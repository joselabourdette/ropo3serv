import { Injectable } from '@nestjs/common';                 // Decorador que marca esta clase como un servicio inyectable
import { InjectRepository } from '@nestjs/typeorm';          // Permite inyectar repositorios de TypeORM
import { Repository } from 'typeorm';                        // Clase base para trabajar con entidades en la BD
import { CreateProfesionDto } from '../dto/create-profesion.dto'; // DTO para crear profesión
import { UpdateProfesionDto } from '../dto/update-profesion.dto'; // DTO para actualizar profesión
import { Profesion } from '../entities/profesion.entity';         // Entidad Profesion

@Injectable()                                                // Indica que esta clase puede ser inyectada en otros módulos
export class ProfesionService {
  constructor(
    @InjectRepository(Profesion)                             // Inyecta el repositorio de la entidad Profesion
    private readonly profesionRepository: Repository<Profesion>, // Guarda el repositorio para operar sobre la tabla
  ) {}

  create(createProfesionDto: CreateProfesionDto): Promise<Profesion> {
    let profesion = this.profesionRepository.create(createProfesionDto); // Crea una instancia de Profesion con los datos del DTO
    return this.profesionRepository.save(profesion);                     // Guarda la nueva profesión en la base de datos
  }

  findAll(): Promise<Profesion[]> {
    return this.profesionRepository.find();               // Devuelve todas las profesiones almacenadas
  }

  findOne(id: number) {
    return this.profesionRepository.findOneBy({ idProfesion: id }); // Busca una profesión por su id (clave primaria)
  }

  update(id: number, updateProfesionDto: UpdateProfesionDto) {
    return `This action updates a #${id} profesion`;      // TODO: implementar correctamente la actualización
  }

  remove(id: number) {
    return `This action removes a #${id} profesion`;      // TODO: implementar eliminación real
  }
}
