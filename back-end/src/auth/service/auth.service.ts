import { Injectable, NotFoundException, BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
// Injectable → para inyección de dependencias
// Excepciones HTTP: NotFoundException (404), BadRequestException (400), ConflictException (409), ForbiddenException (403)
import { InjectRepository } from '@nestjs/typeorm'; // Para inyectar repositorios TypeORM
import { Repository } from 'typeorm'; // Repositorio genérico de TypeORM

import { Usuario } from '../../usuario/entities/usuario.entity'; // Entidad Usuario
import { Cliente } from '../../cliente/entities/cliente.entity'; // Entidad Cliente
import { Profesional } from '../../profesional/entities/profesional.entity'; // Entidad Profesional
import { Rol } from '../../rol/entities/rol.entity'; // Entidad Rol

import * as bcrypt from 'bcrypt'; // Para encriptar contraseñas
import * as crypto from 'crypto'; // Para generar tokens de verificación
import { CreateUsuarioDto } from '../../usuario/dto/create-usuario.dto'; // DTO de creación de usuario
import { EmailService } from './email.service'; // Servicio para enviar emails
import { JwtService } from '@nestjs/jwt'; // Servicio JWT para tokens

@Injectable() // Marca el servicio como inyectable
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>, // Repositorio de usuarios

    @InjectRepository(Rol)
    private readonly rolRepository: Repository<Rol>, // Repositorio de roles

    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>, // Repositorio de clientes

    @InjectRepository(Profesional)
    private readonly profesionalRepository: Repository<Profesional>, // Repositorio de profesionales

    private readonly emailService: EmailService, // Servicio para enviar emails
    private readonly jwtService: JwtService, // Servicio para generar JWT
  ) {}

  // ----------------------------------------------------------
  // Registro + envío de correo de verificación
  // ----------------------------------------------------------
  async register(datos: CreateUsuarioDto) {
    // Verificar duplicados por email o nombre de usuario
    const existente = await this.usuarioRepository.findOne({
      where: [{ email: datos.email }, { nombreDeUsuario: datos.nombreDeUsuario }],
    });

    if (existente) throw new ConflictException('El usuario o email ya están registrados'); 
    // Devuelve 409 Conflict si ya existe usuario

    const hashed = await bcrypt.hash(datos.contrasena, 10); 
    // Encripta la contraseña
    const tokenVerificacion = crypto.randomBytes(32).toString('hex'); 
    // Genera token aleatorio para verificación de cuenta

    const nuevo = this.usuarioRepository.create({
      nombreCompleto: datos.nombreCompleto,
      nombreDeUsuario: datos.nombreDeUsuario,
      email: datos.email,
      contrasena: hashed, // Almacenamos hash
      rol: null, // Inicialmente sin rol
      tokenVerificacion, // Token para verificar cuenta
      verificado: false, // Usuario no verificado
    });

    const guardado = await this.usuarioRepository.save(nuevo); 
    // Guardamos usuario en DB

    // Enviar email de verificación (no bloqueante)
    await this.emailService.sendVerificationEmail(
      guardado.email,
      tokenVerificacion,
      guardado.nombreDeUsuario,
      datos.contrasena,
    );

    // Quitar datos sensibles antes de retornar al frontend
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { contrasena: _, tokenVerificacion: __, ...usuarioSinDatos } = guardado;
    return usuarioSinDatos; 
    // Retorna usuario sin contraseña ni token
  }

  // ----------------------------------------------------------
  // Verificar cuenta por token
  // ----------------------------------------------------------
  async verifyAccount(token: string) {
    const usuario = await this.usuarioRepository.findOne({ where: { tokenVerificacion: token } });
    if (!usuario) throw new BadRequestException('Token inválido o expirado'); 
    // 400 si token no existe

    usuario.verificado = true; // Marcamos como verificado
    usuario.tokenVerificacion = null; // Eliminamos token

    await this.usuarioRepository.save(usuario); // Guardamos cambios

    return { message: 'Cuenta verificada correctamente' }; 
    // Retorno al frontend
  }

  // ----------------------------------------------------------
  // Validar login
  // ----------------------------------------------------------
  async validateUser(login: string, contrasena: string) {
    const usuario = await this.usuarioRepository.findOne({
      where: [{ email: login }, { nombreDeUsuario: login }],
      relations: ['rol'], // Traemos rol para devolver info al frontend
    });

    if (!usuario) return null; 
    // Si no existe usuario → login fallido (frontend recibe null)

    if (!usuario.verificado) throw new ForbiddenException('Debes verificar tu cuenta antes de iniciar sesión'); 
    // 403 si usuario no verificado

    const ok = await bcrypt.compare(contrasena, usuario.contrasena); 
    // Compara contraseña ingresada con hash
    if (!ok) return null; 
    // Contraseña incorrecta → login fallido

    // Quitar pass antes de devolver al frontend
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { contrasena: _, ...res } = usuario;
    return res; 
    // Retorna usuario sin contraseña
  }

  // ----------------------------------------------------------
  // Asignar rol (y crear Cliente o Profesional según corresponda)
  // ----------------------------------------------------------
  async asignarRol(idUsuario: number, idRol: number) {
    const usuario = await this.usuarioRepository.findOne({
      where: { idUsuario },
      relations: ['rol'], 
    });

    if (!usuario) throw new NotFoundException('Usuario no encontrado'); 
    // 404 si no existe usuario

    const rol = await this.rolRepository.findOne({ where: { idRol } });
    if (!rol) throw new BadRequestException('Rol inexistente'); 
    // 400 si el rol no existe

    usuario.rol = rol; 
    await this.usuarioRepository.save(usuario); 
    // Guardamos rol asignado

    // Crear cliente si idRol = 2
    if (idRol === 2) {
      const existeCliente = await this.clienteRepository.findOne({ where: { usuario: { idUsuario } } });
      if (!existeCliente) {
        const nuevoCliente = this.clienteRepository.create({ usuario });
        await this.clienteRepository.save(nuevoCliente);
      }
    }

    // Crear profesional si idRol = 3
    if (idRol === 3) {
      const existeProfesional = await this.profesionalRepository.findOne({ where: { usuario: { idUsuario } } });
      if (!existeProfesional) {
        const nuevoProfesional = this.profesionalRepository.create({ usuario });
        await this.profesionalRepository.save(nuevoProfesional);
      }
    }

    // Quitar contraseña antes de devolver
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { contrasena: __, ...usuarioSinContrasena } = usuario;
    return usuarioSinContrasena; 
    // Retorna usuario actualizado al frontend
  }

  // ----------------------------------------------------------
  // Generar JWT
  // ----------------------------------------------------------
  generateToken(usuario: any) {
    const payload = { sub: usuario.idUsuario, rol: usuario.rol?.idRol }; 
    // Payload con ID y rol
    return this.jwtService.sign(payload); 
    // Devuelve JWT al frontend
  }
}
