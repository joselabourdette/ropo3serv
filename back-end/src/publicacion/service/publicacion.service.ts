import { Injectable, NotFoundException } from '@nestjs/common'; // Importa decorators y errores HTTP de NestJS
import { InjectRepository } from '@nestjs/typeorm'; // Permite inyectar repositorios TypeORM
import { Repository } from 'typeorm'; // Clase base para manejar entidades en BD
import { Publicacion, EstadoPublicacion } from '../entities/publicacion.entity'; // Entidad Publicacion y enum de estado
import { CreatePublicacionDto } from '../dto/create-publicacion.dto'; // DTO para validar creación
import { UpdatePublicacionDto } from '../dto/update-publicacion.dto'; // DTO para validar actualización
import { Profesional } from 'src/profesional/entities/profesional.entity'; // Entidad Profesional asociada
import * as fs from 'fs'; // Para manejar archivos del servidor
import * as path from 'path'; // Para rutas del sistema de archivos

@Injectable() // Indica que esta clase puede ser inyectada como servicio en NestJS
export class PublicacionService {
  constructor(
    @InjectRepository(Publicacion) // Inyecta el repositorio de Publicacion
    private readonly publicacionRepository: Repository<Publicacion>,
    @InjectRepository(Profesional) // Inyecta el repositorio de Profesional
    private readonly profesionalRepository: Repository<Profesional>,
  ) {}

  // ===============================
  // 📌 CREAR PUBLICACIÓN
  // ===============================
  async create(dto: CreatePublicacionDto, files?: Express.Multer.File[]) {
  const rutas = files?.map(file => `/uploads/publicaciones/${file.filename}`) ?? []; // Obtiene rutas de imágenes o array vacío

  const publicacion = this.publicacionRepository.create({
    titulo: dto.titulo, // Asigna título
    descripcion: dto.descripcion, // Descripción
    ubicacion: dto.ubicacion, // Ubicación
    imagenes: rutas, // Guarda array de paths
    estado: dto.estado ?? EstadoPublicacion.ACTIVA, // Si no viene estado, usa ACTIVA
    profesional: { idProfesional: dto.idProfesional } as Partial<Profesional>, // Relaciona profesional sin cargar todo el objeto
  });

  return await this.publicacionRepository.save(publicacion); // Guarda en la BD
}

  // ===============================
  // 📌 BUSCAR PUBLICACIONES POR PROFESIONAL
  // ===============================
async findByProfesional(idProfesional: number) {
  return await this.publicacionRepository.find({
    where: { profesional: { idProfesional } }, // Filtro por ID de profesional
    relations: ["profesional", "profesional.usuario"], // Carga datos del profesional y su usuario
  });
}

  // ===============================
  // 📌 BUSCAR TODAS LAS PUBLICACIONES
  // ===============================
  findAll() {
    return this.publicacionRepository.find({
      relations: ['profesional', "profesional.usuario"], // Incluye relaciones completas
    });
  }

  // ===============================
  // 📌 BUSCAR UNA PUBLICACIÓN POR ID
  // ===============================
  async findOne(id: number) {
      return await this.publicacionRepository.findOne({
      where: { idPublicacion: id }, // Filtro por ID
      relations: ['profesional', "profesional.usuario"], // Incluye relaciones
    });
  }

  // ===============================
  // 📌 BUSCAR POR PALABRAS EN EL TITULO (LIKE)
  // ===============================
async buscarPorTitulo(titulo: string): Promise<Publicacion[]> {
  const palabras = titulo.split(" ").filter(p => p.trim() !== ""); // Divide en palabras no vacías

  const query = this.publicacionRepository
    .createQueryBuilder("publicacion") // QueryBuilder para búsquedas complejas
    .leftJoinAndSelect("publicacion.profesional", "profesional") // Une profesional
    .leftJoinAndSelect("profesional.usuario", "usuario"); // Une usuario del profesional

  palabras.forEach((p, index) => {
    query.orWhere(`publicacion.titulo LIKE :palabra${index}`, {
      [`palabra${index}`]: `%${p}%`, // LIKE '%palabra%'
    });
  });

  return await query.getMany(); // Ejecuta la consulta
}

  // ===============================
  // 📌 ACTUALIZAR PUBLICACIÓN
  // ===============================
  async update(id: number, dto: any, files?: Express.Multer.File[]) {
    const publicacion = await this.publicacionRepository.findOne({
      where: { idPublicacion: id }, // Busca en BD
    });

    if (!publicacion) throw new NotFoundException('Publicación no encontrada'); // Error 404 si no existe

    // ---- Procesar imágenes existentes ----
    let imagenesExistentes: string[] = [];
    if (dto.imagenesExistentes) {
      try {
        imagenesExistentes = JSON.parse(dto.imagenesExistentes); // Parseo JSON del frontend
      } catch {
        imagenesExistentes = []; // Si falla el JSON, no rompe
      }
    }

    // ---- Nuevas imágenes ----
    const nuevas = files?.map(f => `/uploads/publicaciones/${f.filename}`) ?? [];

    // ---- Combinar existentes + nuevas ----
    const nuevasImagenes = [...imagenesExistentes, ...nuevas];

    // ---- Eliminar imágenes antiguas que fueron quitadas ----
    const carpetaUploads = path.resolve(process.cwd(), 'uploads', 'publicaciones');
    const imagenesViejas = publicacion.imagenes || [];

    for (const img of imagenesViejas) {
      if (!nuevasImagenes.includes(img)) { // Si una imagen ya no está
        const rutaArchivo = path.join(carpetaUploads, path.basename(img));
        if (fs.existsSync(rutaArchivo)) { // Si existe el archivo
          try {
            fs.unlinkSync(rutaArchivo); // Se elimina del sistema
            console.log(`🗑️ Imagen eliminada: ${rutaArchivo}`);
          } catch (err) {
            console.error(`❌ Error al eliminar ${rutaArchivo}:`, err);
          }
        }
      }
    }

    // ---- Actualiza campos ----
    publicacion.titulo = dto.titulo ?? publicacion.titulo;
    publicacion.descripcion = dto.descripcion ?? publicacion.descripcion;
    publicacion.ubicacion = dto.ubicacion ?? publicacion.ubicacion;
    publicacion.estado = dto.estado ?? publicacion.estado;
    publicacion.imagenes = nuevasImagenes;

    // ---- Reasignar profesional ----
    if (dto.idProfesional) {
      publicacion.profesional = { idProfesional: dto.idProfesional } as Profesional;
    }

    return await this.publicacionRepository.save(publicacion); // Guarda cambios
  }

  // ===============================
  // 📌 CALIFICAR PROFESIONAL POR PUBLICACIÓN
  // ===============================
async calificarPublicacion(idPublicacion: number, puntuacion: number) {
  const publicacion = await this.publicacionRepository.findOne({
    where: { idPublicacion },
    relations: ['profesional'], // Carga el profesional relacionado
  });

  if (!publicacion) throw new NotFoundException('Publicación no encontrada');

  const profesional = publicacion.profesional;

  // ---- Si nunca fue calificado ----
  const cantidadActual = profesional.cantidadCalificaciones || 0;
  const promedioActual = Number(profesional.calificacionPromedio) || 0;

  // ---- Calcular nuevo promedio ----
  const nuevaCantidad = cantidadActual + 1;
  const nuevoPromedio =
    ((promedioActual * cantidadActual) + puntuacion) / nuevaCantidad;

  // ---- Guardar nuevos valores ----
  profesional.cantidadCalificaciones = nuevaCantidad;
  profesional.calificacionPromedio = nuevoPromedio;

  await this.profesionalRepository.save(profesional);

  return { calificacionPromedio: nuevoPromedio }; // Devuelve nuevo promedio
}

  // ===============================
  // 📌 ELIMINAR PUBLICACIÓN
  // ===============================
  async remove(id: number) {
  const publicacion = await this.publicacionRepository.findOne({
    where: { idPublicacion: id }, // Buscar en BD
  });

  if (!publicacion) throw new NotFoundException('Publicación no encontrada'); // Si no existe → 404

  const carpetaUploads = path.resolve(process.cwd(), 'uploads', 'publicaciones');

  // ---- Eliminar imágenes asociadas ----
  if (publicacion.imagenes && publicacion.imagenes.length > 0) {
    for (const img of publicacion.imagenes) {
      const rutaArchivo = path.join(carpetaUploads, path.basename(img));
      if (fs.existsSync(rutaArchivo)) {
        try {
          fs.unlinkSync(rutaArchivo); // Borra archivo físico
          console.log(`🗑️ Imagen eliminada al borrar publicación: ${rutaArchivo}`);  
        } catch (err) {
          console.error(`❌ Error al eliminar imagen ${rutaArchivo}:`, err);
        }
      }
    }
  }

  // ---- Eliminar registro en BD ----
  await this.publicacionRepository.delete(id);

  return { message: 'Publicación y sus imágenes eliminadas correctamente' }; 
}
}
