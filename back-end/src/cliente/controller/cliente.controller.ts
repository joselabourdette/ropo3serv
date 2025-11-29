import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common'; // Importamos decoradores y utilidades HTTP de NestJS
import { ClienteService } from '../service/cliente.service'; // Servicio que maneja la lógica de negocio de Cliente
import { Cliente } from '../entities/cliente.entity'; // Entidad Cliente
import { UpdateClienteDto } from '../dto/update-cliente.dto'; // DTO para actualizar Cliente

@Controller('cliente') // Prefijo de ruta: /cliente
export class ClienteController {
  constructor(private readonly clienteService: ClienteService) {} // Inyectamos el servicio

  @Post() // Endpoint POST /cliente → crear un cliente
  async create(@Body('idUsuario') idUsuario: number): Promise<Cliente> {
    // Obtenemos idUsuario del body
    // Se recomienda agregar validación: si falta idUsuario, lanzar BadRequestException
    return this.clienteService.create(idUsuario); // Llamamos al servicio para crear el cliente
  }

  @Get() // Endpoint GET /cliente → obtener todos los clientes
  findAll(): Promise<Cliente[]> {
    return this.clienteService.findAll(); // Retorna array de clientes
  }

  @Get(':id') // Endpoint GET /cliente/:id → obtener un cliente por ID
  findOne(@Param('id') id: string) {
    // Convierte el id a número con +id
    // Se recomienda retornar Promise<Cliente> y manejar NotFoundException si no existe
    return this.clienteService.findOne(+id); // Llama al servicio para obtener cliente
  }

  @Patch(':id') // Endpoint PATCH /cliente/:id → actualizar cliente
  update(@Param('id') id: string, @Body() updateClienteDto: UpdateClienteDto) {
    return this.clienteService.update(+id, updateClienteDto); // Llama al servicio para actualizar
  }

  @Delete(':id') // Endpoint DELETE /cliente/:id → eliminar cliente
  remove(@Param('id') id: string) {
    return this.clienteService.remove(+id); // Llama al servicio para eliminar cliente
  }
}