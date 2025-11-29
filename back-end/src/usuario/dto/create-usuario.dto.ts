import {   IsString,   IsEmail,   IsNotEmpty,  MinLength,  MaxLength,  IsNumber,  IsOptional,  IsArray,
  ArrayNotEmpty,  IsInt, } from 'class-validator';
// Clase DTO utilizada para definir la estructura de datos necesaria
// cuando el frontend envía información para crear un usuario.
// Aquí es donde podemos validar datos y asegurarnos de que el backend
// reciba EXACTAMENTE lo que necesita.
export class CreateUsuarioDto {
  @IsString({ message: 'El nombre completo debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El nombre completo es obligatorio.' })
  @MaxLength(100, { message: 'El nombre completo no puede superar 100 caracteres.' })
  // Nombre completo del usuario. 
  // El frontend debe enviarlo; se usa para mostrar el nombre real.
  nombreCompleto: string;

   @IsString({ message: 'El nombre de usuario debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El nombre de usuario es obligatorio.' })
  @MaxLength(100, { message: 'El nombre de usuario no puede superar 100 caracteres.' })
  // Nombre de usuario (nickname).  
  // Este campo suele usarse para login o identificación pública.
  nombreDeUsuario: string;

  @IsEmail({}, { message: 'El email debe tener un formato válido.' })
  @IsNotEmpty({ message: 'El email es obligatorio.' })
  @MaxLength(150, { message: 'El email no puede superar 150 caracteres.' })
  // Email del usuario.  
  // Debe ser único en la base de datos (eso se valida en el entity).
  // Sirve también para envío de email de verificación.
  email: string;

  @IsString({ message: 'La contraseña debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'La contraseña es obligatoria.' })
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres.' })
  @MaxLength(255, { message: 'La contraseña no puede superar 255 caracteres.' })
  // Contraseña del usuario.  
  // Aquí solo se recibe en texto plano; en el servicio se debe encriptar antes de guardar.
  contrasena: string;

  @IsNumber({}, { message: 'El idRol debe ser un número válido.' })
  @IsNotEmpty({ message: 'El idRol es obligatorio.' })
  // ID del rol asociado (Cliente, Profesional, Admin…).  
  // Es una clave foránea hacia la tabla Rol, usada por TypeORM.
  idRol: number;

  @IsOptional()
  @IsArray({ message: 'idProfesion debe ser un arreglo de números.' })
  @ArrayNotEmpty({ message: 'El arreglo idProfesion no puede estar vacío.', each: false })
  @IsInt({ each: true, message: 'Cada id de profesión debe ser un número entero.' })
  // (Opcional) Identificadores de profesiones asociadas.  
  // Esto NO está en el entity Usuario directamente; probablemente luego
  // lo uses en el servicio para crear un registro en Profesional y asociarlo. 
  idProfesion?: number[];
}
