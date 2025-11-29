import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';   
// Importa validadores para el DTO:
// - IsEmail → valida formato email
// - IsNotEmpty → evita campos vacíos
// - MinLength → fuerza longitud mínima para contraseña

// =======================================
// DTO PARA REGISTRO DE USUARIO
// =======================================
export class RegisterUserDto {

  @IsNotEmpty({ message: 'El nombre completo es obligatorio' })     
  // Valida que el nombre NO venga vacío → si falla devuelve 400 Bad Request
  nombre: string;                                                    // Nombre completo enviado desde el frontend

  @IsNotEmpty({ message: 'El nombre de usuario es obligatorio' })     
  // Valida que el nombre de usuario no llegue vacío
  nombreDeUsuario: string;                                           // Username del usuario

  @IsEmail({}, { message: 'El email no es válido' })                 
  // Valida que el email tenga formato correcto → si no, 400 y mensaje personalizado
  email: string;                                                     // Email de registro

  @IsNotEmpty({ message: 'La contraseña es obligatoria' })           
  // Valida que la contraseña no llegue vacía
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' }) 
  // Exige longitud mínima → si falla, Nest devuelve 400
  contrasena: string;                                                // Contraseña enviada por el usuario
}