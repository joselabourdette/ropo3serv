import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common'; // Importa decoradores y excepciones HTTP de NestJS
import { InjectRepository } from '@nestjs/typeorm';                                 // Permite inyectar repositorios de TypeORM
import { Repository } from 'typeorm';                                               // Tipo genérico del repositorio
import { Rol } from '../entities/rol.entity';                                       // Entidad Rol del sistema

@Injectable()                                                                        // Marca la clase como un servicio inyectable
export class RolService {                                                            // Declaración del servicio
  constructor(
    @InjectRepository(Rol)                                                           // Inyecta el repositorio asociado a la entidad Rol
    private readonly rolRepo: Repository<Rol>,                                      // Guarda el repositorio en una propiedad privada
  ) {}

  // Crear un rol
  async crear(nombreRol: string) {                                                   // Método para crear un nuevo rol
    const existe = await this.rolRepo.findOne({ where: { nombreRol } });            // Busca si ya existe un rol con ese nombre
    if (existe) {                                                                    // Si existe...
      throw new BadRequestException(`El rol "${nombreRol}" ya existe`);             // Lanza error 400 con mensaje claro
    }

    const nuevoRol = this.rolRepo.create({ nombreRol });                            // Crea una instancia nueva del rol (sin guardarla aún)
    return await this.rolRepo.save(nuevoRol);                                       // Guarda el rol en la base de datos y lo retorna
  }

  // Listar todos los roles
  async listar() {                                                                   // Método para obtener todos los roles
    return await this.rolRepo.find();                                                // Retorna todos los registros de la tabla Rol
  }

  // Buscar un rol por ID
  async obtenerUno(idRol: number) {                                                  // Método para obtener un rol específico
    const rol = await this.rolRepo.findOne({ where: { idRol } });                   // Busca el rol por ID
    if (!rol) {                                                                      // Si no existe...
      throw new NotFoundException(`Rol con ID ${idRol} no encontrado`);             // Lanza error 404
    }
    return rol;                                                                      // Retorna el rol encontrado
  }

  // Actualizar un rol
  async actualizar(idRol: number, nombreRol: string) {                               // Método para modificar un rol existente
    const rol = await this.obtenerUno(idRol);                                        // Busca el rol → si no existe lanza NotFound
    rol.nombreRol = nombreRol;                                                       // Reemplaza el nombre del rol en memoria
    return await this.rolRepo.save(rol);                                             // Guarda los cambios en la base de datos
  }

  // Eliminar un rol
  async eliminar(idRol: number) {                                                    // Método para eliminar un rol
    const rol = await this.obtenerUno(idRol);                                        // Busca el rol → si no existe lanza NotFound
    await this.rolRepo.remove(rol);                                                  // Elimina el rol de la base de datos
    return { message: `Rol con ID ${idRol} eliminado correctamente` };              // Retorna un mensaje amigable para el frontend
  }
}
