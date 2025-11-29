import { Injectable } from '@nestjs/common'; 
// Injectable → Permite inyectar el guard en controladores o servicios
import { AuthGuard } from '@nestjs/passport'; 
// AuthGuard de Passport → se usa para proteger rutas

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {} 
// Creamos un guard llamado JwtAuthGuard que extiende el AuthGuard de Passport
// El parámetro 'jwt' hace referencia a la estrategia JWT definida en tu módulo de autenticación
// Este guard intercepta las solicitudes y valida que el token JWT enviado en Authorization header sea válido
// Si el token es inválido o falta, devuelve automáticamente un 401 Unauthorized al frontend