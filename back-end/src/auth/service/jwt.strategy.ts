import { Injectable } from '@nestjs/common'; 
// Injectable → Permite inyectar la estrategia en otros módulos
import { PassportStrategy } from '@nestjs/passport'; 
// PassportStrategy → Clase base para crear estrategias de autenticación
import { ExtractJwt, Strategy } from 'passport-jwt'; 
// Strategy → Estrategia JWT de Passport
// ExtractJwt → Funciones auxiliares para extraer token de la petición

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), 
      // Extrae el token JWT del header Authorization: Bearer <token>
      ignoreExpiration: false, 
      // No ignorar la expiración → token vencido devuelve 401
      secretOrKey: process.env.JWT_SECRET, 
      // Clave secreta usada para verificar la firma del JWT
    });
  }

  async validate(payload: any) {
    // Este método se ejecuta si el token es válido
    // payload → datos decodificados del JWT
    return {
      idUsuario: payload.sub, 
      rol: payload.rol, 
      // Devuelve al request.user los datos necesarios para control de acceso
    };
    // Frontend no recibe esto directamente, pero el backend puede usar request.user en controladores
  }
}