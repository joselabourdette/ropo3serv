import {
  Controller,                 // Decorador que define una clase como controlador
  Get,                        // Maneja peticiones HTTP GET
  Post,                       // Maneja peticiones HTTP POST
  Body,                       // Extrae datos del cuerpo de la petición
  Param,                      // Extrae parámetros de la URL
  Patch,                      // Maneja peticiones HTTP PATCH (actualizar parcial)
  Delete,                     // Maneja peticiones HTTP DELETE
  ParseIntPipe,               // Convierte parámetro a número y valida
} from '@nestjs/common';
import { ProfesionalService } from '../service/profesional.service'; // Servicio usado por el controlador
import { CreateProfesionalDto } from '../dto/create-profesional.dto'; // DTO para crear profesional
import { UpdateProfesionalDto } from '../dto/update-profesional.dto'; // DTO para actualizar
import { Profesional } from '../entities/profesional.entity';          // Entidad Profesional

@Controller('profesional')     // Ruta base → /profesional
export class ProfesionalController {
  constructor(private readonly profesionalService: ProfesionalService) {} // Inyección del servicio

  @Post()                      // POST /profesional
  create(@Body() createDto: CreateProfesionalDto): Promise<Profesional> {
    return this.profesionalService.create(createDto); // Llama al servicio para crear
  }

  @Get()                       // GET /profesional
  findAll(): Promise<Profesional[]> {
    return this.profesionalService.findAll(); // Retorna todos los profesionales
  }

  // Busca por idProfesional
  @Get(':id')                  // GET /profesional/:id
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.profesionalService.findOne(id); // Llama al servicio → busca por id
  }

  // Busca por idUsuario, útil si no sabemos el idProfesional.
  @Get("usuario/:idUsuario")   // GET /profesional/usuario/:idUsuario
  findByUsuario(@Param("idUsuario") idUsuario: number) {
    return this.profesionalService.findByUsuario(+idUsuario); // Busca por usuario
  }

  @Patch(':id')                // PATCH /profesional/:id
  update(
    @Param('id', ParseIntPipe) id: number,          // Valida ID como número
    @Body() updateDto: UpdateProfesionalDto,        // Datos de actualización
  ) {
    return this.profesionalService.update(id, updateDto); // Actualiza profesional
  }

  @Delete(':id')               // DELETE /profesional/:id
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.profesionalService.remove(id); // Elimina el profesional
  }

  @Post(':id/asignar-profesiones') // POST /profesional/:id/asignar-profesiones
  asignarProfesiones(
    @Param('id', ParseIntPipe) id: number,            // ID del profesional
    @Body('idsProfesion') idsProfesion: number[],     // Lista de IDs de profesiones
  ) {
    return this.profesionalService.asignarProfesiones(id, idsProfesion); // Asigna profesiones
  }
}