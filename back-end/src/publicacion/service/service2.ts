import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException, Logger } from '@nestjs/common';
// Importa decoradores y excepciones de NestJS: NotFoundException(404), BadRequestException(400), InternalServerErrorException(500)
// Logger facilita registrar mensajes en consola/registro.

import { InjectRepository } from '@nestjs/typeorm';
// Permite inyectar repositorios de TypeORM.

import { Repository } from 'typeorm';
// Tipo genérico de repositorio.

import { Publicacion, EstadoPublicacion } from '../entities/publicacion.entity';
// Entidad Publicacion y enum EstadoPublicacion.

import { CreatePublicacionDto } from '../dto/create-publicacion.dto';
// DTO para crear publicaciones.

import { UpdatePublicacionDto } from '../dto/update-publicacion.dto';
// DTO para actualizar publicaciones.

import { Profesional } from 'src/profesional/entities/profesional.entity';
// Entidad Profesional para verificar existencia y actualizar calificaciones.

import * as fs from 'fs';
// Módulo fs para manipulación de archivos en disco.

import * as path from 'path';
// Módulo path para rutas de archivos seguras.

@Injectable()
// Marca la clase como servicio inyectable en NestJS.
export class PublicacionService {
  private readonly logger = new Logger(PublicacionService.name);
  // Instancia de Logger con el nombre del servicio.

  constructor(
    @InjectRepository(Publicacion)
    private readonly publicacionRepository: Repository<Publicacion>,
    // Repositorio para Publicacion.

    @InjectRepository(Profesional)
    private readonly profesionalRepository: Repository<Profesional>,
    // Repositorio para Profesional.
  ) {}

  // ===============================
  // CREAR PUBLICACIÓN
  // ===============================
  async create(dto: CreatePublicacionDto, files?: Express.Multer.File[]) {
    // Método que crea una publicación y guarda rutas de imágenes.

    // Validación básica de DTO obligatorios
    if (!dto.titulo || typeof dto.titulo !== 'string') {
      throw new BadRequestException('El título es obligatorio y debe ser texto');
    }
    // Si no viene idProfesional, rechazamos (ya que la publicación debe pertenecer a un profesional)
    if (!dto.idProfesional) {
      throw new BadRequestException('El idProfesional es obligatorio');
    }

    // Verificar que exista el profesional
    const profesionalExistente = await this.profesionalRepository.findOne({
      where: { idProfesional: dto.idProfesional },
    });
    if (!profesionalExistente) {
      throw new BadRequestException(`Profesional con id ${dto.idProfesional} no existe`);
    }

    // Convertir archivos a rutas públicas (si hay)
    const rutas = files?.map(file => `/uploads/publicaciones/${file.filename}`) ?? [];
    // Genera array de rutas públicas o array vacío si no hay archivos.

    const publicacion = this.publicacionRepository.create({
      titulo: dto.titulo,
      descripcion: dto.descripcion ?? null,
      ubicacion: dto.ubicacion ?? null,
      imagenes: rutas,
      estado: dto.estado ?? EstadoPublicacion.ACTIVA,
      profesional: { idProfesional: dto.idProfesional } as Partial<Profesional>,
    });
    // Crea la entidad en memoria con los datos validados y la relación al profesional.

    try {
      const guardada = await this.publicacionRepository.save(publicacion);
      // Guarda en la base de datos.
      return { ok: true, data: guardada };
      // Respuesta consistente para el frontend.
    } catch (err) {
      // Si hay error en DB, si hubo archivos subidos conviene limpiarlos para no dejar basura
      if (rutas.length > 0) {
        for (const r of rutas) {
          try {
            const rutaArchivo = path.resolve(process.cwd(), r.replace('/uploads/', 'uploads/'));
            if (fs.existsSync(rutaArchivo)) {
              fs.unlinkSync(rutaArchivo);
              this.logger.warn(`Archivo eliminado tras fallo DB: ${rutaArchivo}`);
            }
          } catch (e) {
            this.logger.error(`Error al eliminar archivo tras fallo DB: ${e?.message ?? e}`, e);
          }
        }
      }
      this.logger.error('Error creando publicación', err);
      throw new InternalServerErrorException('Error al crear la publicación');
    }
  }

  // ===============================
  // BUSCAR POR PROFESIONAL
  // ===============================
  async findByProfesional(idProfesional: number) {
    // Retorna publicaciones de un profesional con relaciones necesarias.

    if (!idProfesional || isNaN(Number(idProfesional))) {
      throw new BadRequestException('idProfesional inválido');
    }
    // Validación simple del parámetro

    try {
      const publicaciones = await this.publicacionRepository.find({
        where: { profesional: { idProfesional } },
        relations: ['profesional', 'profesional.usuario'],
      });
      return { ok: true, data: publicaciones };
    } catch (err) {
      this.logger.error(`Error al obtener publicaciones del profesional ${idProfesional}`, err);
      throw new InternalServerErrorException('Error al obtener publicaciones del profesional');
    }
  }

  // ===============================
  // LISTAR TODAS
  // ===============================
  async findAll() {
    // Retorna todas las publicaciones con relaciones necesarias.
    try {
      const publicaciones = await this.publicacionRepository.find({
        relations: ['profesional', 'profesional.usuario'],
      });
      return { ok: true, data: publicaciones };
    } catch (err) {
      this.logger.error('Error al listar publicaciones', err);
      throw new InternalServerErrorException('Error al listar publicaciones');
    }
  }

  // ===============================
  // OBTENER UNA PUBLICACIÓN
  // ===============================
  async findOne(id: number) {
    // Busca una publicación por su id.
    if (!id || isNaN(Number(id))) {
      throw new BadRequestException('ID inválido');
    }

    try {
      const publicacion = await this.publicacionRepository.findOne({
        where: { idPublicacion: id },
        relations: ['profesional', 'profesional.usuario'],
      });
      if (!publicacion) throw new NotFoundException('Publicación no encontrada');
      return { ok: true, data: publicacion };
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      this.logger.error(`Error al obtener publicacion ${id}`, err);
      throw new InternalServerErrorException('Error al obtener la publicación');
    }
  }

  // ===============================
  // BUSCAR POR TITULO (palabras)
  // ===============================
  async buscarPorTitulo(titulo: string): Promise<{ ok: true; data: Publicacion[] } | { ok: true; data: [] }> {
    // Si no se provee título o es vacío, devolver array vacío (consistente y evita consultas inútiles)
    if (!titulo || typeof titulo !== 'string' || titulo.trim() === '') {
      return { ok: true, data: [] };
    }

    const palabras = titulo.split(' ').filter(p => p.trim() !== '');
    // Separa por palabras relevantes

    try {
      const query = this.publicacionRepository
        .createQueryBuilder('publicacion')
        .leftJoinAndSelect('publicacion.profesional', 'profesional')
        .leftJoinAndSelect('profesional.usuario', 'usuario');

      palabras.forEach((p, index) => {
        // Construir condiciones OR para cada palabra (LIKE)
        query.orWhere(`publicacion.titulo LIKE :palabra${index}`, {
          [`palabra${index}`]: `%${p}%`,
        });
      });

      const results = await query.getMany();
      return { ok: true, data: results };
    } catch (err) {
      this.logger.error('Error en búsqueda por título', err);
      throw new InternalServerErrorException('Error buscando publicaciones');
    }
  }

  // ===============================
  // ACTUALIZAR PUBLICACIÓN
  // ===============================
  async update(id: number, dto: UpdatePublicacionDto | any, files?: Express.Multer.File[]) {
    // Busca la publicación
    if (!id || isNaN(Number(id))) {
      throw new BadRequestException('ID inválido');
    }

    const publicacion = await this.publicacionRepository.findOne({
      where: { idPublicacion: id },
    });

    if (!publicacion) throw new NotFoundException('Publicación no encontrada');

    // Procesar lista de imágenes existentes enviada desde frontend (string JSON en FormData)
    let imagenesExistentes: string[] = [];
    if (dto.imagenesExistentes) {
      try {
        imagenesExistentes = JSON.parse(dto.imagenesExistentes);
        if (!Array.isArray(imagenesExistentes)) imagenesExistentes = [];
      } catch (err) {
        // Si viene mal formado → consideramos vacío (no lanzamos 500)
        imagenesExistentes = [];
      }
    }

    // Generar rutas de nuevas imágenes subidas
    const nuevas = files?.map(f => `/uploads/publicaciones/${f.filename}`) ?? [];

    // Combinar las existentes con las nuevas (el frontend decide qué conservar en imagenesExistentes)
    const nuevasImagenes = [...imagenesExistentes, ...nuevas];

    // Carpetas y eliminación segura de archivos que ya no se requieren
    const carpetaUploads = path.resolve(process.cwd(), 'uploads', 'publicaciones');
    const imagenesViejas = publicacion.imagenes || [];

    for (const img of imagenesViejas) {
      if (!nuevasImagenes.includes(img)) {
        const rutaArchivo = path.join(carpetaUploads, path.basename(img));
        try {
          if (fs.existsSync(rutaArchivo)) {
            fs.unlinkSync(rutaArchivo);
            this.logger.log(`Imagen eliminada: ${rutaArchivo}`);
          }
        } catch (err) {
          // En lugar de romper la ejecución, registramos y lanzamos un 500 si es crítico.
          this.logger.error(`Error eliminando archivo ${rutaArchivo}`, err);
          // No siempre queremos abortar la actualización por un fallo de FS; depende del criterio.
          // Aquí elegimos continuar la operación y registrar el fallo.
        }
      }
    }

    // Actualizar campos solo si vienen en el DTO, conservando los valores previos
    publicacion.titulo = dto.titulo ?? publicacion.titulo;
    publicacion.descripcion = dto.descripcion ?? publicacion.descripcion;
    publicacion.ubicacion = dto.ubicacion ?? publicacion.ubicacion;
    publicacion.estado = dto.estado ?? publicacion.estado;
    publicacion.imagenes = nuevasImagenes;

    // Si se solicita reasignar profesional, validamos existencia
    if (dto.idProfesional) {
      const profIdNum = Number(dto.idProfesional);
      if (isNaN(profIdNum)) throw new BadRequestException('idProfesional inválido');
      const profesionalExistente = await this.profesionalRepository.findOne({
        where: { idProfesional: profIdNum },
      });
      if (!profesionalExistente) throw new BadRequestException(`Profesional con id ${profIdNum} no existe`);
      publicacion.profesional = { idProfesional: profIdNum } as Profesional;
    }

    try {
      const actualizado = await this.publicacionRepository.save(publicacion);
      return { ok: true, data: actualizado };
    } catch (err) {
      this.logger.error(`Error guardando publicación ${id}`, err);
      throw new InternalServerErrorException('Error al actualizar la publicación');
    }
  }

  // ===============================
  // CALIFICAR PUBLICACIÓN -> ACTUALIZA PROMEDIO DEL PROFESIONAL
  // ===============================
  async calificarPublicacion(idPublicacion: number, puntuacion: number) {
    if (!idPublicacion || isNaN(Number(idPublicacion))) {
      throw new BadRequestException('idPublicacion inválido');
    }
    if (puntuacion == null || isNaN(Number(puntuacion))) {
      throw new BadRequestException('puntuacion inválida');
    }

    const publicacion = await this.publicacionRepository.findOne({
      where: { idPublicacion },
      relations: ['profesional'],
    });

    if (!publicacion) throw new NotFoundException('Publicación no encontrada');

    const profesional = publicacion.profesional;
    if (!profesional) throw new NotFoundException('Profesional asociado no encontrado');

    try {
      // Valores actuales
      const cantidadActual = profesional.cantidadCalificaciones ?? 0;
      const promedioActual = Number(profesional.calificacionPromedio) ?? 0;

      // Calculo del nuevo promedio ponderado
      const nuevaCantidad = cantidadActual + 1;
      const nuevoPromedio = ((promedioActual * cantidadActual) + Number(puntuacion)) / nuevaCantidad;

      profesional.cantidadCalificaciones = nuevaCantidad;
      profesional.calificacionPromedio = nuevoPromedio;

      await this.profesionalRepository.save(profesional);

      return { ok: true, data: { calificacionPromedio: nuevoPromedio } };
    } catch (err) {
      this.logger.error('Error al calificar publicación', err);
      throw new InternalServerErrorException('Error al procesar la calificación');
    }
  }

  // ===============================
  // ELIMINAR PUBLICACIÓN (y sus imágenes en disco)
  // ===============================
  async remove(id: number) {
    if (!id || isNaN(Number(id))) {
      throw new BadRequestException('ID inválido');
    }

    const publicacion = await this.publicacionRepository.findOne({
      where: { idPublicacion: id },
    });

    if (!publicacion) throw new NotFoundException('Publicación no encontrada');

    const carpetaUploads = path.resolve(process.cwd(), 'uploads', 'publicaciones');

    // Intentar eliminar archivos relacionados (si existen)
    if (publicacion.imagenes && publicacion.imagenes.length > 0) {
      for (const img of publicacion.imagenes) {
        const rutaArchivo = path.join(carpetaUploads, path.basename(img));
        try {
          if (fs.existsSync(rutaArchivo)) {
            fs.unlinkSync(rutaArchivo);
            this.logger.log(`Imagen eliminada al borrar publicación: ${rutaArchivo}`);
          }
        } catch (err) {
          this.logger.error(`Error al eliminar imagen ${rutaArchivo}`, err);
          // Continuamos con la eliminación del registro aún si no pudimos borrar algún archivo físico.
        }
      }
    }

    try {
      await this.publicacionRepository.delete(id);
      return { ok: true, message: 'Publicación y sus imágenes eliminadas correctamente' };
    } catch (err) {
      this.logger.error(`Error eliminando publicacion ${id}`, err);
      throw new InternalServerErrorException('Error al eliminar la publicación');
    }
  }
}
