import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
// Importamos los decoradores de NestJS necesarios para manejar rutas, parámetros y validaciones

import { MensajeService } from '../service/mensaje.service';
// Importamos el servicio donde está la lógica de negocio

import { CreateMensajeDto } from '../dto/create-mensaje.dto';
// DTO para validar datos de creación de mensaje

import { UpdateMensajeDto } from '../dto/update-mensaje.dto';
// DTO para validar datos de actualización de mensaje


@Controller('mensaje') 
// Define el endpoint base: todas las rutas serán /mensaje/...
export class MensajeController {
  constructor(private readonly mensajeService: MensajeService) {}
  // Inyectamos el servicio para usar sus métodos


  @Post()
  // Ruta POST /mensaje → crear un mensaje
  create(@Body() createMensajeDto: CreateMensajeDto) {
    // Recibe en el cuerpo el DTO con validaciones automáticas
    return this.mensajeService.create(createMensajeDto);
    // Llama al servicio para crear el mensaje
  }


  @Get()
  // Ruta GET /mensaje → traer todos los mensajes
  findAll() {
    return this.mensajeService.findAll();
    // Devuelve todos los mensajes almacenados
  }


  @Get(':id')
  // Ruta GET /mensaje/:id → obtener un mensaje puntual por ID
  findOne(@Param('id') id: string) {
    // Obtiene el parámetro id desde la URL
    return this.mensajeService.findOne(+id);
    // Lo convierte a número y llama al servicio
  }


  @Get('conversacion/:idEmisor/:idReceptor')
  // Ruta GET /mensaje/conversacion/1/2 → obtengo mensajes entre Usuario 1 y 2
  findConversacion(
    @Param('idEmisor') idEmisor: number,
    // id del emisor

    @Param('idReceptor') idReceptor: number,
    // id del receptor
  ) {
    return this.mensajeService.findConversacion(idEmisor, idReceptor);
    // Busca la conversación entre ambas IDs
  }
  

  @Get('conversaciones/:idUsuario')
  // Ruta GET /mensaje/conversaciones/5 → todas las conversaciones del usuario 5
  findConversaciones(@Param('idUsuario', ParseIntPipe) idUsuario: number) {
    // ParseIntPipe valida que el parámetro sea numérico (evita errores)
    return this.mensajeService.findConversaciones(idUsuario);
    // Retorna todas las conversaciones en las que participa el usuario
  }


  @Patch(':id')
  // Ruta PATCH /mensaje/:id → actualizar un mensaje
  update(@Param('id') id: string, @Body() updateMensajeDto: UpdateMensajeDto) {
    // Recibe id por URL + DTO con validaciones
    return this.mensajeService.update(+id, updateMensajeDto);
  }


  @Delete(':id')
  // Ruta DELETE /mensaje/:id → borrar un mensaje por ID
  remove(@Param('id') id: string) {
    return this.mensajeService.remove(+id);
  }
}
