import {
  Controller,              // Decorador para definir un controlador REST
  Get,                     // Maneja peticiones GET
  Post,                    // Maneja peticiones POST
  Body,                    // Extrae el cuerpo (JSON) del request
  Patch,                   // Maneja peticiones PATCH (actualizar)
  Param,                   // Extrae parámetros de la URL
  Delete,                  // Maneja peticiones DELETE
  UseGuards,               // Permite proteger rutas con guards (JWT)
  UseInterceptors,         // Permite interceptores (para subir archivos)
  UploadedFiles            // Obtiene múltiples archivos subidos
} from '@nestjs/common';

import { UsuarioService } from '../service/usuario.service'; 
// Servicio que contiene la lógica de negocio (BD)

import { CreateUsuarioDto } from '../dto/create-usuario.dto'; 
// DTO para crear usuarios

import { UpdateUsuarioDto } from '../dto/update-usuario.dto'; 
// DTO para actualizar usuarios

import { AddFavoritoDto, RemoveFavoritoDto } from '../dto/favoritos.dto';
// DTOs para agregar y quitar favoritos

import { RegisterUserDto } from '../dto/register-user.dto'; 
// DTO del registro público de usuarios

import { LoginUserDto } from '../dto/login-user.dto';
// DTO del login

import { JwtAuthGuard } from '../../auth/service/jwt-auth.guard';
// Guard que protege rutas y valida token JWT

import { FilesInterceptor } from '@nestjs/platform-express';
// Interceptor para subir múltiples archivos

import { diskStorage } from 'multer';
// Configuración de almacenamiento local para archivos

import { extname } from 'path';
// Para obtener la extensión del archivo subido

@Controller('usuario') 
// Define la ruta base: /usuario
export class UsuarioController {
  constructor(private readonly usuarioService: UsuarioService) {} 
  // Inyección del servicio de usuarios

  // -------------------------------
  // 🔓 RUTA PÚBLICA: Crear usuario (con rol)
  // -------------------------------
  @Post()
  crearUsuario(@Body() body: any) {                          // Toma todo el body sin DTO ❗(recomendado usar CreateUsuarioDto)
    return this.usuarioService.crearUsuarioConRol(body);     // Llama al servicio
  }

  // -------------------------------
  // 🔓 RUTA PÚBLICA: Registro de usuarios
  // -------------------------------
  @Post('register')
  register(@Body() body: RegisterUserDto) {                  // Recibe datos validados por DTO
    return this.usuarioService.register(body);               // Lógica de registro completo
  }

  // -------------------------------
  // 🔓 RUTA PÚBLICA: Login
  // -------------------------------
  @Post('login')
  login(@Body() body: LoginUserDto) {                        // Recibe email + contraseña (DTO)
    return this.usuarioService.login(body.email, body.contrasena); 
    // Devuelve token + datos del usuario
  }

  // -------------------------------
  // 🔐 RUTA PROTEGIDA: Obtener todos los usuarios
  // -------------------------------
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.usuarioService.findAll();                    // Devuelve lista de usuarios
  }

  // -------------------------------
  // 🔐 RUTA PROTEGIDA: Obtener un usuario por ID
  // -------------------------------
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {                         // Extrae el id de la URL
    return this.usuarioService.findOne(+id);                 // Llama al servicio (conversión a number)
  }

  // -------------------------------
  // 🔐 RUTA PROTEGIDA: Actualizar usuario
  // -------------------------------
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, 
         @Body() updateUsuarioDto: UpdateUsuarioDto) {       // Valida datos con DTO
    return this.usuarioService.update(+id, updateUsuarioDto);
  }

  // -------------------------------
  // 🔐 RUTA PROTEGIDA: Eliminar usuario
  // -------------------------------
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usuarioService.remove(+id);
  }

  // ===============================
  // ⭐ FAVORITOS ⭐
  // ===============================

  // 🔐 Añadir favorito
  @UseGuards(JwtAuthGuard)
  @Post(':id/favoritos')
  addFavorito(@Param('id') idUsuario: number, 
              @Body() dto: AddFavoritoDto) {                // DTO con idPublicacion
    console.log('ADD FAVORITO -> idUsuario:', idUsuario, 'idPublicacion:', dto.idPublicacion);
    return this.usuarioService.agregarFavorito(idUsuario, dto.idPublicacion);
  }

  // 🔐 Quitar favorito
  @UseGuards(JwtAuthGuard)
  @Delete(':id/favoritos')
  removeFavorito(@Param('id') idUsuario: number, 
                 @Body() dto: RemoveFavoritoDto) {
    return this.usuarioService.quitarFavorito(idUsuario, dto.idPublicacion);
  }

  // 🔐 Obtener favoritos del usuario
  @UseGuards(JwtAuthGuard)
  @Get(':id/favoritos')
  getFavoritos(@Param('id') idUsuario: number) {
    return this.usuarioService.obtenerFavoritos(idUsuario);
  }

  // ===============================
  // ⭐ SUBIDA DE IMÁGENES DEL USUARIO ⭐
  // ===============================

  @Post(':id/imagenes')
  @UseInterceptors(
    FilesInterceptor('imagenes', 5, {                        // Interceptor para múltiples archivos (máx 5)
      storage: diskStorage({
        destination: './uploads/usuarios',                   // Carpeta donde se guardan
        filename: (req, file, cb) => {                       // Genera nombre único
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, uniqueSuffix + extname(file.originalname)); 
          // Extensión original preservada
        },
      }),
    }),
  )
  async uploadImagenes(
    @Param('id') id: string,                                 // Extrae el id del usuario
    @UploadedFiles() files: Express.Multer.File[],           // Archivos enviados
  ) {
    const imagenes = files.map((f) => `/uploads/usuarios/${f.filename}`);
    console.log('📸 Imágenes subidas:', imagenes);

    return this.usuarioService.actualizarImagenes(+id, imagenes);  
    // Actualiza en BD
  }
}
