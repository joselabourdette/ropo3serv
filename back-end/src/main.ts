import { NestFactory } from '@nestjs/core'; // Importa NestFactory para crear la aplicación NestJS
import { AppModule } from './app.module';   // Importa el módulo raíz de la aplicación
import * as express from 'express';         // Importa Express para servir archivos estáticos y configuraciones extra
import { join } from 'path';                // Importa join para construir rutas de forma segura

async function bootstrap() {                // Función principal que arranca el servidor
  const app = await NestFactory.create(AppModule); // Crea la instancia de la app Nest usando AppModule

  app.enableCors({ origin: 'http://localhost:5173' }); 
  // Habilita CORS para permitir peticiones desde tu frontend en Vite (puerto 5173)

  app.use('/uploads', express.static(join(__dirname, '..', 'uploads')));
  // Expone la carpeta "uploads" como pública → permite acceder a: http://localhost:3000/uploads/archivo.jpg
  // __dirname = /dist/backend/src, se hace join para volver al root y entrar a /uploads

  await app.listen(process.env.PORT ?? 3000); 
  // Levanta el servidor en el puerto definido en .env o sino usa 3000
}

bootstrap();                                // Llama a la función para iniciar la aplicación
