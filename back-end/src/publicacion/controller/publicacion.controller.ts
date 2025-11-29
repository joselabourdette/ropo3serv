import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFiles, Req, Query  } from '@nestjs/common'; 
// Importa decoradores para definir endpoints y parámetros de NestJS

import { PublicacionService } from '../service/publicacion.service';                 
// Importa el servicio que contiene la lógica de negocio

import { CreatePublicacionDto } from '../dto/create-publicacion.dto';              
// DTO para validar datos al crear una publicación

import { UpdatePublicacionDto } from '../dto/update-publicacion.dto';              
// DTO para validar datos al actualizar una publicación

import { FilesInterceptor } from '@nestjs/platform-express';                        
// Permite manejar múltiples archivos enviados desde el cliente

import { diskStorage } from 'multer';                                               
// Permite configurar dónde se guardan los archivos subidos

import { Publicacion } from '../entities/publicacion.entity';                       
// Entidad asociada a la tabla de publicaciones


@Controller('publicacion')                                                          
// Define el prefijo para todos los endpoints de este controlador → /publicacion
export class PublicacionController {
  constructor(private readonly publicacionService: PublicacionService) {}           
  // Inyecta el servicio PublicacionService

  // Crear publicación
  @Post()                                                                          
  // Endpoint POST /publicacion

  @UseInterceptors(FilesInterceptor('imagenes', 10, {                              
  // Activa multer para subir hasta 10 archivos bajo el campo "imagenes"

    storage: diskStorage({
      destination: './uploads/publicaciones',                                       
      // Carpeta donde se guardarán las imágenes

      filename: (req, file, cb) => {                                               
        // Función para generar el nombre único del archivo

        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);   
        // Crea un sufijo único para evitar colisiones de nombre

        cb(null, uniqueSuffix + '-' + file.originalname);                          
        // Guarda el archivo con el sufijo + nombre original
      },
    }),
  }))
  async create(@Req() req: any, @UploadedFiles() files?: Express.Multer.File[]) {  
  // Recibe body + archivos subidos

    const dto = req.body as unknown as CreatePublicacionDto;                       
    // Convierte el body en el DTO correspondiente

    dto.idProfesional = Number(dto.idProfesional);                                 
    // idProfesional llega como string en FormData → convertir a número

    return this.publicacionService.create(dto, files);                              
    // Llama al servicio para crear la publicación
  };


  @Get("profesional/:id")                                                          
  // Endpoint GET /publicacion/profesional/:id
  findByProfesional(@Param("id") id: number) {
    return this.publicacionService.findByProfesional(id);                          
    // Devuelve publicaciones según su profesional dueño
  }

  @Get()                                                                            
  // Endpoint GET /publicacion
  findAll() {
    return this.publicacionService.findAll();                                       
    // Retorna todas las publicaciones
  }

  
  @Get('buscar')                                                                    
  // Endpoint GET /publicacion/buscar?titulo=xxx
  async buscarPorTitulo(@Query('titulo') titulo: string): Promise<Publicacion[]> {  
    if (!titulo || titulo.trim() === '') return [];                                 
    // Si el título está vacío, retorna un array vacío (evita búsquedas innecesarias)

    return this.publicacionService.buscarPorTitulo(titulo);                         
    // Llama al servicio para buscar por título
  }
  
  @Get(':id')                                                                       
  // Endpoint GET /publicacion/:id
  findOne(@Param('id') id: string) {
    return this.publicacionService.findOne(+id);                                    
    // Busca una publicación por ID
  }

  @Patch(':id')                                                                     
  // Endpoint PATCH /publicacion/:id → actualizar publicación
  @UseInterceptors(FilesInterceptor('imagenes', 10, {                               
  // Permite subir imágenes opcionales al actualizar
    storage: diskStorage({
      destination: './uploads/publicaciones',
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + '-' + file.originalname);
      },
    }),
  }))
  async update(
    @Param('id') id: string,
    @Req() req: any,                                                                
    // Body enviado desde FormData
    @UploadedFiles() files?: Express.Multer.File[],                                 
    // Archivos subidos opcionalmente
  ) {
    const dto = req.body as UpdatePublicacionDto;                                   
    // Convierte el body en DTO de actualización

    return this.publicacionService.update(Number(id), dto , files);                 
    // Llama al servicio para actualizar la publicación
  }

  @Patch(':idPublicacion/calificar')                                                
  // Endpoint PATCH /publicacion/:id/calificar
  async calificarPublicacion(
    @Param('idPublicacion') idPublicacion: number,
    @Body('puntuacion') puntuacion: number                                          
    // Recibe solo la puntuación desde el body
  ) {
    return this.publicacionService.calificarPublicacion(idPublicacion, puntuacion); 
    // Llama al servicio para registrar la calificación
  }


  @Delete(':id')                                                                    
  // Endpoint DELETE /publicacion/:id
  remove(@Param('id') id: string) {
    return this.publicacionService.remove(+id);                                     
    // Llama al servicio para eliminar una publicación
  }
}
