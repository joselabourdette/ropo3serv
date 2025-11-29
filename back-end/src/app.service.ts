import { Injectable } from '@nestjs/common'; 
// Importa el decorador @Injectable, que permite que esta clase pueda ser inyectada como servicio

@Injectable() 
// Marca la clase como un servicio inyectable dentro del ecosistema de NestJS
export class AppService {

  getHello(): string { 
    // Método público que devuelve un string; se usa en AppController
    return 'Hello World!'; 
    // Respuesta fija que muestra un mensaje simple
  }

}
