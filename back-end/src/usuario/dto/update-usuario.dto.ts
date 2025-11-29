import { PartialType } from '@nestjs/mapped-types';                   
// Importa PartialType → convierte todos los campos del DTO base en opcionales.
// Ideal para updates porque no exige enviar todos los datos del usuario.

import { CreateUsuarioDto } from './create-usuario.dto';              
// Importa el DTO original de creación para reutilizar sus validaciones iniciales.

import { IsOptional, IsArray, IsString } from 'class-validator';      
// Importa validadores adicionales para campos opcionales del update.

// =======================================
// DTO PARA ACTUALIZAR USUARIO
// =======================================
export class UpdateUsuarioDto extends PartialType(CreateUsuarioDto) {  
  // Extiende el createDTO pero vuelve TODOS sus campos opcionales.
  // Esto cumple la regla de UPDATE: el usuario puede mandar solo lo que quiera modificar.

  @IsOptional()                                                      
  // Valida que este campo puede venir o NO venir en la petición.

  @IsArray()                                                         
  // Obliga a que "imagenes" sea un arreglo si llega desde el frontend.

  @IsString({ each: true })                                          
  // Valida que cada elemento dentro del array sea un string (ruta de imagen).

  imagenes?: string[];                                              
  // Campo opcional para actualizar las imágenes del usuario.
}