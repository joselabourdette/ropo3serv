import { IsEmail, IsNotEmpty } from 'class-validator';     // Importa validadores: IsEmail para verificar formato email y IsNotEmpty para evitar campos vacíos

// =======================================
// DTO para LOGIN DE USUARIO
// =======================================
export class LoginUserDto {

  @IsEmail()                                               // Valida automáticamente que el email tenga formato correcto → si no, Nest devuelve 400 Bad Request
  email: string = '';                                      // Campo que se recibe desde el frontend. Valor por defecto vacío (evita undefined)

  @IsNotEmpty()                                            // Valida que la contraseña NO llegue vacía → si llega vacía, devuelve 400 con mensaje claro
  contrasena: string = '';                                 // Contraseña ingresada por el usuario
}
