import { IsNotEmpty,  IsString,   MaxLength,   IsOptional,   IsArray,   IsEnum,   IsNumber,} from 'class-validator';
import { EstadoPublicacion } from "../entities/publicacion.entity";  
// Importa el enum EstadoPublicacion desde la entidad.  
// Esto permite que el DTO acepte solo estados válidos definidos en esa entidad.

export class CreatePublicacionDto {  

  @IsNumber({}, { message: 'El idProfesional debe ser un número válido.' })
  @IsNotEmpty({ message: 'El idProfesional es obligatorio.' })
  idProfesional: number;               
  // ID del profesional al que pertenece la publicación.  
  // Se espera que venga del frontend.

  @IsString({ message: 'El título debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El título es obligatorio.' })
  @MaxLength(255, { message: 'El título no puede superar los 255 caracteres.' })
  titulo: string;                      
  // Título de la publicación. Debe venir como texto.

  @IsOptional()
  @IsString({ message: 'La descripción debe ser una cadena de texto.' })
  descripcion?: string;                
  // Campo opcional: descripción detallada.

  @IsOptional()
  @IsString({ message: 'La ubicación debe ser una cadena de texto.' })
  ubicacion?: string;                  
  // Campo opcional: ubicación donde ofrece el servicio.

  @IsOptional()
  @IsArray({ message: 'Las imágenes deben enviarse en un arreglo.' })
  @IsString({ each: true, message: 'Cada imagen debe ser una cadena con la ruta del archivo.' })
  imagen?: string[];                   
  // Campo opcional: arreglo de strings con rutas URL de imágenes.

  @IsOptional()
  @IsEnum(EstadoPublicacion, { message: 'El estado debe ser: activa, pausada o finalizada.', })
  estado?: EstadoPublicacion;          
  // Campo opcional: estado (ej: ACTIVA, PAUSADA, ELIMINADA).  
  // Solo permite valores válidos del enum importado.
}
