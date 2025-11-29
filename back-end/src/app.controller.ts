import { Controller, Get } from '@nestjs/common'; 
// Importa decoradores de NestJS:
// @Controller → define un controlador
// @Get → define una ruta HTTP GET

import { AppService } from './app.service'; 
// Importa el servicio asociado a este controlador (lógica de negocio básica)

@Controller() 
// Define un controlador en la raíz: http://localhost:3000/
export class AppController {
  constructor(private readonly appService: AppService) {} 
  // Inyecta AppService en el controlador (inyección de dependencias)

  @Get('Hello') 
  // Ruta GET en: http://localhost:3000/Hello
  getHello(): string {
    return this.appService.getHello(); 
    // Devuelve el string generado por AppService.getHello()
  }

  @Get()
  // Ruta GET en la raíz: http://localhost:3000/
  getRoot() {
    return { message: "Backend NestJS corriendo!" }; 
    // Respuesta JSON simple confirmando que el backend está activo
  }

}