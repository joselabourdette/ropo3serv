import { Module } from '@nestjs/common'; // Decorador principal para definir un módulo de NestJS
import { ConfigModule } from '@nestjs/config'; // Permite cargar variables de entorno (.env)
import { ServeStaticModule } from '@nestjs/serve-static'; // Sirve archivos estáticos como frontend
import { join } from 'path'; // Construye rutas compatibles en cualquier SO

import { TypeOrmModule } from '@nestjs/typeorm'; // Integración con TypeORM para la BD
import { AppController } from './app.controller'; // Controlador principal del proyecto
import { AppService } from './app.service'; // Servicio principal del proyecto

// Importación de los módulos internos del proyecto (cada uno maneja un área)
import { UsuarioModule } from './usuario/module/usuario.module';
import { RolModule } from './rol/module/rol.module';
import { ClienteModule } from './cliente/module/cliente.module';
import { ProfesionalModule } from './profesional/module/profesional.module';
import { ProfesionModule } from './profesion/module/profesion.module';
import { PublicacionModule } from './publicacion/module/publicacion.module';
import { MensajeModule } from './mensaje/module/mensaje.module';
import { AuthModule } from './auth/module/auth.module';

// entidades → modelos que representan tablas de la BD
import { Usuario } from './usuario/entities/usuario.entity';
import { Rol } from './rol/entities/rol.entity';
import { Cliente } from './cliente/entities/cliente.entity';
import { Profesional } from './profesional/entities/profesional.entity';
import { Profesion } from './profesion/entities/profesion.entity';
import { ProfesionalProfesion } from './profesional/entities/profesionalprofesion.entity';
import { Publicacion } from './publicacion/entities/publicacion.entity';
import { Mensaje } from './mensaje/entities/mensaje.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Carga automáticamente las variables del .env
    // isGlobal: true → disponible en todos los módulos sin volver a importarlo

    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'frontend'),
      // Define la ruta donde está compilado el frontend (si se usa build)
      serveRoot: '',   
      // Sirve el frontend desde la raíz → http://localhost:3000/
    }),

    // conexión a la base de datos
    TypeOrmModule.forRoot({
      type: 'mysql', // Motor de base de datos
      host: process.env.DB_HOST || 'localhost', // Host de la BD
      port: Number(process.env.DB_PORT) || 3306, // Puerto de la BD
      username: process.env.DB_USER || 'root', // Usuario del MySQL
      password: process.env.DB_PASS || 'Admin', // Contraseña del MySQL
      database: process.env.DB_NAME || 'ropo2beta', // Nombre de la BD a usar

      autoLoadEntities: true,
      // Permite que TypeORM cargue automáticamente todas las entidades importadas en los módulos

      entities: [
        // Lista manual de entidades (aunque autoLoadEntities ya las cargaría igual)
        Usuario,
        Rol,
        Cliente,
        Profesional,
        Profesion,
        ProfesionalProfesion,
        Publicacion,
        Mensaje,
      ],

      synchronize: false,
      // ❗IMPORTANTE: false en producción para no destruir la BD
      // Revisa las migraciones más adelante si necesitás actualizar esquemas

      logging: false,
      // logging: true imprime todas las consultas SQL (útil para debug)
    }),

    // Módulos de tu aplicación
    AuthModule,          // Manejo de login, JWT, validaciones de acceso
    UsuarioModule,       // CRUD de usuarios
    RolModule,           // CRUD de roles
    ClienteModule,       // CRUD de clientes
    ProfesionalModule,   // CRUD de profesionales
    ProfesionModule,     // CRUD de profesiones
    PublicacionModule,   // CRUD de publicaciones
    MensajeModule,       // Envío y lectura de mensajes entre usuarios
  ],

  controllers: [AppController], // Controladores del módulo raíz
  providers: [AppService],       // Servicios del módulo raíz
})
export class AppModule {} // Exporta el módulo principal del backend