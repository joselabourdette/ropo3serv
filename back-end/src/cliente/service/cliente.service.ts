import {
  BadRequestException, // Excepción HTTP para errores de validación o datos incorrectos (400)
  Injectable, // Marca la clase como inyectable en NestJS
  NotFoundException, // Excepción HTTP para recursos no encontrados (404)
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm'; // Para inyectar repositorios TypeORM
import { Repository } from 'typeorm'; // Repositorio genérico de TypeORM
import { Cliente } from '../entities/cliente.entity'; // Entidad Cliente
import { Usuario } from '../../usuario/entities/usuario.entity'; // Entidad Usuario

import { UpdateClienteDto } from '../dto/update-cliente.dto'; // DTO para actualizar Cliente

let ROL_CLIENTE = 2; // Constante que define el ID del rol "Cliente"

@Injectable() // Permite inyectar el servicio en un controlador
export class ClienteService {
  constructor(
    @InjectRepository(Cliente) private clienteRepo: Repository<Cliente>, // Repositorio de Cliente
    @InjectRepository(Usuario) private usuarioRepo: Repository<Usuario>, // Repositorio de Usuario
  ) {}

  // Crear un nuevo cliente a partir de un usuario existente
  async create(idUsuario: number): Promise<Cliente> {
    let usuario = await this.usuarioRepo.findOne({
      where: { idUsuario }, // Buscamos usuario por ID
      relations: ['rol', 'cliente'], // Traemos rol y relación cliente
    });

    if (!usuario) throw new NotFoundException(`Usuario ${idUsuario} no existe`); 
    // Si no existe el usuario, devolvemos 404 al frontend

    if (!usuario.rol || usuario.rol.idRol !== ROL_CLIENTE) {
      throw new BadRequestException(
        `El usuario ${idUsuario} no tiene rol Cliente`,
      ); 
      // Validación de rol → 400 si no es cliente
    }

    if (usuario.cliente) {
      throw new BadRequestException(`El usuario ${idUsuario} ya es Cliente`); 
      // Validación: usuario ya tiene cliente asignado
    }

    const cliente = this.clienteRepo.create({ usuario }); 
    // Creamos la entidad cliente en memoria asociada al usuario

    return this.clienteRepo.save(cliente); 
    // Guardamos en DB y retornamos al frontend
  }

  // Obtener todos los clientes
  findAll() {
    return this.clienteRepo.find({
      relations: ['usuario', 'usuario.rol'], 
      // Trae usuario y su rol para que frontend tenga todos los datos necesarios
    });
  }

  // Obtener un cliente por ID
  findOne(id: number) {
    return this.clienteRepo.findOne({
      where: { idCliente: id }, 
      relations: ['usuario', 'usuario.rol'], 
      // Incluye usuario y rol
    });
    // Nota: actualmente no lanza NotFoundException si no existe → se debería agregar para frontend
  }

  // Actualizar cliente por ID
  update(id: number, updateClienteDto: UpdateClienteDto) {
    return `This action updates a #${id} cliente`; 
    // TODO: implementar lógica real con clienteRepo.save() y manejo de errores HTTP
  }

  // Eliminar cliente por ID
  remove(id: number) {
    return `This action removes a #${id} cliente`; 
    // TODO: implementar lógica real con clienteRepo.delete() y manejo de errores HTTP
  }
}