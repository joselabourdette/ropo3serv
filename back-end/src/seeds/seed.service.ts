import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rol } from '../rol/entities/rol.entity';
import { Usuario } from '../usuario/entities/usuario.entity';
import { Profesion } from '../profesion/entities/profesion.entity';
import { Profesional } from '../profesional/entities/profesional.entity'
import { Publicacion } from '../publicacion/entities/publicacion.entity';
import * as fs from 'fs';

@Injectable()
export class SeedService {
  constructor(
    @InjectRepository(Rol)
    private rolRepo: Repository<Rol>,
    @InjectRepository(Usuario)
    private usuarioRepo: Repository<Usuario>,
    @InjectRepository(Profesion)
    private profesionRepo: Repository<Profesion>,
    @InjectRepository(Profesional)
    private profesionalRepo: Repository<Profesional>,
    @InjectRepository(Publicacion)
    private publicacionRepo: Repository<Publicacion>,
  ) { }

  async runSeed() {                                                  
    // Método principal que ejecuta el seed completo.

    const roles = JSON.parse(fs.readFileSync('src/seeds/roles.json', 'utf8'));
    // Lee el archivo roles.json y lo convierte a un array de objetos.

    await this.rolRepo.save(roles);                                 
    // Inserta todos los roles en la base de datos.

    const usuariosJson = JSON.parse(fs.readFileSync('src/seeds/usuarios.json', 'utf8'));
    // Carga el archivo con usuarios base.

    for (const u of usuariosJson) {                                  
      // Itera todos los usuarios del JSON.

      const rol = roles.find(r => r.idRol === u.idRol);             
      // Busca el rol correspondiente según idRol.

      if (!rol) throw new Error(`Rol con id ${u.idRol} no existe`);
      // Valida que el rol exista → Manejo básico de errores.

      await this.usuarioRepo.save({
        // Inserta el usuario en la base de datos con la relación rol.

        nombreCompleto: u.nombreCompleto,                           
        nombreDeUsuario: u.nombreDeUsuario,
        email: u.email,
        contrasena: u.contrasena,                                   
        // Importante: aquí la contraseña viene sin encriptar porque es seed.
        // Está bien para datos iniciales, pero no en producción.

        rol,                                                        
        // Asocia el objeto Rol completo como relación.

        verificado: u.verificado,                                   
        tokenVerificacion: u.tokenVerificacion,                     
        // Permite que el usuario quede validado o no según el JSON.
      });
    }

    const profesiones = JSON.parse(fs.readFileSync('src/seeds/profesiones.json', 'utf8'));
    // Carga profesiones base.

    await this.profesionRepo.save(profesiones);                      
    // Inserta todas las profesiones en la BD.

    const profesionalesJson = JSON.parse(fs.readFileSync('src/seeds/profesionales.json', 'utf8'));
    // Carga profesionales del archivo JSON.

    await this.profesionalRepo.save(profesionalesJson);              
    // Inserta profesionales (solo datos simples, sin relaciones extra).

    const publicaciones = JSON.parse(fs.readFileSync('src/seeds/publicaciones.json', 'utf8'));
    // Carga publicaciones del JSON.

    await this.publicacionRepo.save(publicaciones);                  
    // Inserta las publicaciones.

    console.log('✅ Seed completo');                                 
    // Mensaje final de éxito.
  }
}