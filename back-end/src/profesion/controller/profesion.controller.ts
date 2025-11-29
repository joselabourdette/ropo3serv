import {
  Controller,             // Permite definir una clase como controlador HTTP
  Get,                    // Decorador para manejar solicitudes GET
  Post,                   // Decorador para manejar solicitudes POST
  Body,                   // Extrae el cuerpo de la petición
  Patch,                  // Decorador para actualizar parcialmente (HTTP PATCH)
  Param,                  // Para obtener parámetros de la URL
  Delete,                 // Decorador para manejar DELETE
} from '@nestjs/common';
import { ProfesionService } from '../service/profesion.service'; // Servicio que contiene la lógica de negocio
import { CreateProfesionDto } from '../dto/create-profesion.dto'; // DTO para crear profesión
import { UpdateProfesionDto } from '../dto/update-profesion.dto'; // DTO para actualizar profesión
import { Profesion } from '../entities/profesion.entity';          // Entidad Profesión para tipado

@Controller('profesion')                          // Define el prefijo de ruta: /profesion
export class ProfesionController {
  constructor(private readonly profesionService: ProfesionService) {} // Inyección del servicio

  @Post()                                         // Endpoint POST /profesion
  async create(
    @Body() createProfesionDto: CreateProfesionDto, // Recibe los datos del cuerpo
  ): Promise<Profesion> {
    return this.profesionService.create(createProfesionDto); // Llama al servicio para crear
  }

  @Get()                                          // Endpoint GET /profesion
  findAll() {
    return this.profesionService.findAll();       // Devuelve todas las profesiones
  }

  @Get(':id')                                     // Endpoint GET /profesion/:id
  findOne(@Param('id') id: string) {              // Obtiene el parámetro id de la URL
    return this.profesionService.findOne(+id);    // Llama al servicio convirtiendo id a número
  }

  @Patch(':id')                                   // Endpoint PATCH /profesion/:id
  update(
    @Param('id') id: string,                      // Id de la URL
    @Body() updateProfesionDto: UpdateProfesionDto, // Datos nuevos para actualización
  ) {
    return this.profesionService.update(+id, updateProfesionDto); // Ejecuta la actualización
  }

  @Delete(':id')                                  // Endpoint DELETE /profesion/:id
  remove(@Param('id') id: string) {               // Obtiene id
    return this.profesionService.remove(+id);     // Llama al servicio para eliminar
  }
}
