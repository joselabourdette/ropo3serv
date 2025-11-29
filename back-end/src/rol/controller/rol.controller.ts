import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';   // Importa los decoradores necesarios para definir rutas y manejar solicitudes HTTP en NestJS
import { RolService } from '../service/rol.service';                                  // Importa el servicio que contiene la lógica de negocio de los roles
import { CreateRolDto } from '../dto/create-rol.dto';                                  // Importa el DTO que valida los datos recibidos para crear o actualizar un rol

@Controller('roles')                                                                    // Define el controlador y asigna el prefijo de ruta '/roles'
export class RolController {                                                            // Declara la clase del controlador
  constructor(private readonly rolService: RolService) {}                               // Inyecta el servicio RolService para poder usar sus métodos

  // Crear un rol
  @Post()                                                                               // Define la ruta POST /roles
  create(@Body() createRolDto: CreateRolDto) {                                          // Extrae el cuerpo de la petición y lo valida contra el DTO CreateRolDto
    return this.rolService.crear(createRolDto.nombreRol);                               // Llama al servicio para crear un rol y devuelve la respuesta
  }

  // Listar todos los roles
  @Get()                                                                                // Define la ruta GET /roles
  findAll() {                                                                           // Método que maneja la solicitud GET
    return this.rolService.listar();                                                    // Llama al servicio para obtener la lista de roles
  }

  // Obtener un rol por ID
  @Get(':idRol')                                                                        // Define la ruta GET /roles/:idRol
  findOne(@Param('idRol') idRol: number) {                                              // Obtiene el parámetro de la URL como string (Nest no lo convierte automáticamente)
    return this.rolService.obtenerUno(Number(idRol));                                   // Lo convierte manualmente a número y llama al servicio
  }

  // Actualizar un rol
  @Put(':idRol')                                                                        // Define la ruta PUT /roles/:idRol
  update(@Param('idRol') idRol: number, @Body() createRolDto: CreateRolDto) {           // Obtiene el ID y los datos enviados en el body
    return this.rolService.actualizar(Number(idRol), createRolDto.nombreRol);           // Llama al servicio para actualizar el rol
  }

  // Eliminar un rol
  @Delete(':idRol')                                                                     // Define la ruta DELETE /roles/:idRol
  remove(@Param('idRol') idRol: number) {                                               // Obtiene el ID del rol a eliminar
    return this.rolService.eliminar(Number(idRol));                                     // Convierte el ID y ejecuta la eliminación en el servicio
  }
}
