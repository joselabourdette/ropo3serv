import { NestFactory } from '@nestjs/core';           
// Importa NestFactory → permite crear una instancia de la aplicación NestJS.

import { SeedModule } from './seed.module';           
// Importa el módulo donde está configurado todo lo necesario para ejecutar el seed.

import { SeedService } from './seed.service';         
// Importa el servicio que contiene la lógica real del seed (insertar datos en BD).

async function bootstrap() {                          
  // Declara una función asíncrona para poder usar await.

  const appContext = await NestFactory.createApplicationContext(SeedModule);
  // En lugar de iniciar el servidor HTTP, se crea un contexto de aplicación.
  // Esto es ideal para scripts como seeds, cron jobs o inicializaciones.

  const seedService = appContext.get(SeedService);    
  // Obtiene una instancia del SeedService desde el contenedor de dependencias de Nest.

  await seedService.runSeed();                        
  // Ejecuta el método principal del seed.
  // Aquí se realizan inserciones iniciales en la base de datos: roles, usuarios, etc.

  await appContext.close();                           
  // Una vez finalizado el proceso, cerramos la aplicación correctamente para liberar recursos.

  console.log('✅ Seed finalizado');                   
  // Mensaje de confirmación en consola.
}

bootstrap();                                          
// Llama a la función para ejecutar el script.
