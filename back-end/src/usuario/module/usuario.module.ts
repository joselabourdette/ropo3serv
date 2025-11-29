import { Module } from '@nestjs/common'; 
// Importa el decorador @Module para definir un módulo en NestJS

import { UsuarioService } from '../service/usuario.service'; 
// Importa el servicio encargado de la lógica de negocio de usuarios

import { UsuarioController } from '../controller/usuario.controller'; 
// Importa el controlador que expone los endpoints HTTP relacionados a usuarios

import { TypeOrmModule } from '@nestjs/typeorm'; 
// Permite integrar TypeORM dentro de este módulo

import { Usuario } from '../entities/usuario.entity'; 
// Entidad Usuario, representa la tabla usuarios en la base de datos

import { Rol } from 'src/rol/entities/rol.entity'; 
// Entidad Rol, para relaciones muchos-a-uno o uno-a-muchos con usuarios

import { Cliente } from 'src/cliente/entities/cliente.entity'; 
// Entidad Cliente (muchos usuarios pueden estar relacionados a un cliente)

import { Profesional } from 'src/profesional/entities/profesional.entity'; 
// Entidad Profesional (relación de usuario ↔ profesional)

@Module({
  imports: [
    TypeOrmModule.forFeature([Usuario, Rol, Cliente, Profesional]),
    // Registra las entidades en este módulo para poder usar los repositorios de TypeORM
    // Esto permite inyectar: @InjectRepository(Usuario), etc.
  ],

  controllers: [UsuarioController],
  // El controlador que recibirá las peticiones HTTP: /usuario, /usuario/:id, etc.

  providers: [UsuarioService],
  // Servicio con la lógica de negocio (crear, actualizar, borrar, validar usuario, etc.)

  exports: [UsuarioService],
  // Exporta el servicio para que pueda ser usado por otros módulos (por ejemplo AuthModule)
})
export class UsuarioModule {}
// Declara oficialmente el módulo Usuario único en el proyecto