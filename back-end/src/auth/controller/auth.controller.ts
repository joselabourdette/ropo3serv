import {
  Controller,
  Post,
  Body,
  Get,
  Query,
  HttpException,
  HttpStatus,
} from '@nestjs/common'; // Importamos decoradores y utilidades HTTP de NestJS
import { AuthService } from '../service/auth.service'; // Servicio que maneja lógica de autenticación
import { CreateUsuarioDto } from '../../usuario/dto/create-usuario.dto'; // DTO para crear usuario

@Controller('auth') // Prefijo de ruta: /auth
export class AuthController {
  constructor(private readonly authService: AuthService) {} // Inyectamos servicio AuthService

  // ------------------------------------------------------
  // 📝 Registro
  // ------------------------------------------------------
  @Post('register') // Endpoint POST /auth/register → registrar usuario
  async register(@Body() dto: CreateUsuarioDto) {
    // Recibe DTO completo desde frontend
    return this.authService.register(dto); 
    // Llama al servicio para registrar usuario y retorna resultado
    // Se recomienda que el servicio lance BadRequestException si los datos son inválidos
  }

  // ------------------------------------------------------
  // 📧 Verificar cuenta por email
  // ------------------------------------------------------
  @Get('verify') // Endpoint GET /auth/verify?token=...
  async verify(@Query('token') token: string) {
    // Recibe token desde query string
    return this.authService.verifyAccount(token); 
    // Llama al servicio para verificar cuenta
    // Se recomienda que el servicio lance NotFoundException si token inválido o expirado
  }

  // ------------------------------------------------------
  // 🔐 Login
  // ------------------------------------------------------
  @Post('login') // Endpoint POST /auth/login
  async login(@Body() body: { nombreDeUsuario: string; contrasena: string }) {
    const usuario = await this.authService.validateUser(
      body.nombreDeUsuario,
      body.contrasena,
    ); 
    // Llama al servicio para validar credenciales

    if (!usuario)
      throw new HttpException(
        'Usuario o contraseña incorrectos',
        HttpStatus.UNAUTHORIZED,
      ); 
    // Si credenciales incorrectas → devuelve 401 al frontend

    // Si no tiene rol → debe elegir rol
    if (!usuario.rol) {
      return {
        message: 'Debes seleccionar un rol para continuar.',
        needsRoleSelection: true,
        userId: usuario.idUsuario,
      }; 
      // Retorna información para que frontend muestre opción de seleccionar rol
    }

    const token = this.authService.generateToken(usuario); 
    // Genera JWT con datos del usuario

    return {
      message: 'Login exitoso',
      token, // Token JWT
      user: usuario, // Datos del usuario
    }; 
    // Devuelve JSON al frontend
  }

  // ------------------------------------------------------
  // 🎭 Asignar rol
  // ------------------------------------------------------
  @Post('asignar-rol') // Endpoint POST /auth/asignar-rol
  async asignarRol(@Body() body: { idUsuario: number; idRol: number }) {
    if (!body.idUsuario || !body.idRol)
      throw new HttpException(
        'idUsuario e idRol son requeridos.',
        HttpStatus.BAD_REQUEST,
      ); 
    // Validación de campos → 400 si faltan

    const user = await this.authService.asignarRol(
      body.idUsuario,
      body.idRol,
    ); 
    // Llama al servicio para asignar rol al usuario

    return {
      message: 'Rol asignado correctamente',
      user, 
      // Retorna usuario actualizado al frontend
    };
  }
}
