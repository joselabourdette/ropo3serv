import {
  NotFoundException,
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'; // ✔ Excepciones estándar de NestJS para manejar errores HTTP

import { InjectRepository } from '@nestjs/typeorm'; // ✔ Permite inyectar repositorios de TypeORM
import { Repository } from 'typeorm'; // ✔ Clase base de repositorio

// ✔ Entidades del sistema
import { Usuario } from '../entities/usuario.entity';
import { Rol } from 'src/rol/entities/rol.entity';
import { Cliente } from 'src/cliente/entities/cliente.entity';
import { Profesional } from 'src/profesional/entities/profesional.entity';
import { ProfesionalProfesion } from 'src/profesional/entities/profesionalprofesion.entity';

// ✔ DTOs para validación
import { CreateUsuarioDto } from '../dto/create-usuario.dto';
import { UpdateUsuarioDto } from '../dto/update-usuario.dto';

import * as bcrypt from 'bcrypt'; // ✔ Para hashear contraseñas
import * as fs from 'fs'; // ✔ Para eliminar archivos de imágenes antiguas
import * as path from 'path'; // ✔ Para resolver rutas de archivos

@Injectable() // ✔ Hace que este servicio pueda ser inyectado en otros módulos
export class UsuarioService {

  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>, // ✔ Repositorio de usuarios

    @InjectRepository(Rol)
    private readonly rolRepository: Repository<Rol>, // ✔ Repositorio de roles

    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>, // ✔ Repositorio para clientes

    @InjectRepository(Profesional)
    private readonly profesionalRepository: Repository<Profesional>, // ✔ Repositorio para profesionales
  ) {}
  // --------------------------------------------------------------
  // 1) REGISTRO
  // --------------------------------------------------------------
  async register(data: Partial<Usuario>) {

    // ✔ Verifica que el email no exista
    const existeEmail = await this.usuarioRepository.findOne({
      where: { email: data.email },
    });
    if (existeEmail)
      throw new BadRequestException('El email ya está registrado');

    // ✔ Verifica que el nombre de usuario sea único
    const existeUser = await this.usuarioRepository.findOne({
      where: { nombreDeUsuario: data.nombreDeUsuario },
    });
    if (existeUser)
      throw new BadRequestException('El nombre de usuario ya está en uso');

    // ✔ Rol por defecto (id 1 = usuario normal)
    const rolDefault = await this.rolRepository.findOne({
      where: { idRol: 1 },
    });
    if (!rolDefault)
      throw new BadRequestException('El rol por defecto no existe');

    // ✔ Validación básica
    if (!data.contrasena)
      throw new BadRequestException('La contraseña es obligatoria');

    // ✔ Hashea la contraseña
    const hashedPass = await bcrypt.hash(data.contrasena, 10);

    // ✔ Crea instancia del usuario
    const nuevoUsuario = this.usuarioRepository.create({
      ...data,
      contrasena: hashedPass,
      rol: rolDefault,
    });

    // ✔ Lo guarda en la BD
    const usuarioGuardado = await this.usuarioRepository.save(nuevoUsuario);

    // ✔ No devolvemos la contraseña
    const { contrasena, ...resto } = usuarioGuardado;

    return { message: 'Usuario registrado correctamente', usuario: resto };
  }

  // --------------------------------------------------------------
  // 2) LOGIN
  // --------------------------------------------------------------
  async login(email: string, password: string) {

    // ✔ Busca usuario por email
    const usuario = await this.usuarioRepository.findOne({
      where: { email },
      relations: ['rol'], // ✔ También trae el rol
    });

    if (!usuario)
      throw new UnauthorizedException('Credenciales inválidas');

    // ✔ Compara contraseña hasheada
    const match = await bcrypt.compare(password, usuario.contrasena);
    if (!match)
      throw new UnauthorizedException('Credenciales inválidas');

    // ✔ Oculta la contraseña antes de devolver
    const { contrasena: _, ...resto } = usuario;
    return { message: 'Login exitoso', usuario: resto };
  }

  // --------------------------------------------------------------
  // 3) CREAR USUARIO CON ROL (ADMIN)
  // --------------------------------------------------------------
  async crearUsuarioConRol(data: CreateUsuarioDto): Promise<Usuario> {

    // ✔ Verifica que el rol exista
    const rol = await this.rolRepository.findOneBy({ idRol: data.idRol });
    if (!rol) throw new BadRequestException(`Rol ${data.idRol} no existe`);

    // ✔ Hashear contraseña
    const hashedPass = await bcrypt.hash(data.contrasena, 10);

    // ✔ Crear usuario
    const usuario = this.usuarioRepository.create({
      ...data,
      contrasena: hashedPass,
      rol,
    });

    await this.usuarioRepository.save(usuario);

    // ✔ Si es cliente → crear registro en tabla Cliente
    if (data.idRol === 2) {
      await this.clienteRepository.save(
        this.clienteRepository.create({ usuario }),
      );
    }

    // ✔ Si es profesional → crear profesional y sus profesiones
    if (data.idRol === 3) {

      // Crea el profesional con usuario
      let profesional = this.profesionalRepository.create({
        usuario,
        profesiones: [],
      });

      profesional = await this.profesionalRepository.save(profesional);

      // Normaliza ID de profesiones → permite array o número único
      let ids: number[] = [];

      if (data.idProfesion != null) {
        ids = Array.isArray(data.idProfesion)
          ? data.idProfesion
          : [data.idProfesion];
      }

      // Crea relaciones profesional-profesión
      const profesionesIntermedias = ids.map((id) => {
        const pp = new ProfesionalProfesion();
        pp.profesion = { idProfesion: id } as any;
        pp.profesional = profesional;
        return pp;
      });

      // Asigna profesiones
      profesional.profesiones = profesionesIntermedias;

      // Guarda cambios
      await this.profesionalRepository.save(profesional);
    }
    return usuario;
  }

  // --------------------------------------------------------------
  // 4) LISTAR TODOS LOS USUARIOS
  // --------------------------------------------------------------
  findAll() {
    return this.usuarioRepository.find({ relations: ['rol'] });
  }

  // --------------------------------------------------------------
  // 5) OBTENER USUARIO POR ID
  // --------------------------------------------------------------
  findOne(id: number) {
    return this.usuarioRepository.findOne({
      where: { idUsuario: id },
      relations: ['rol'],
    });
  }

  // --------------------------------------------------------------
  // 6) ACTUALIZAR USUARIO
  // --------------------------------------------------------------
  async update(id: number, updateDto: UpdateUsuarioDto): Promise<Usuario> {

    // ✔ Busca usuario
    let usuario = await this.usuarioRepository.findOne({
      where: { idUsuario: id },
      relations: ['rol'],
    });

    if (!usuario)
      throw new NotFoundException(`Usuario ${id} no existe`);

    // ✔ Si cambia el rol
    if (updateDto.idRol) {

      const rol = await this.rolRepository.findOneBy({
        idRol: updateDto.idRol,
      });

      if (!rol)
        throw new BadRequestException(`El rol ${updateDto.idRol} no existe`);

      usuario.rol = rol;

      // Si ahora es cliente
      if (rol.idRol === 2) {
        const existeCliente = await this.clienteRepository.findOne({
          where: { usuario: { idUsuario: usuario.idUsuario } },
        });

        if (!existeCliente) {
          await this.clienteRepository.save(
            this.clienteRepository.create({ usuario }),
          );
        }
      }

      // Si ahora es profesional
      if (rol.idRol === 3) {
        const existeProfesional = await this.profesionalRepository.findOne({
          where: { usuario: { idUsuario: usuario.idUsuario } },
        });

        if (!existeProfesional) {
          await this.profesionalRepository.save(
            this.profesionalRepository.create({ usuario }),
          );
        }
      }
    }

    // ✔ Aplica cambios restantes (sin idRol)
    const { idRol, ...resto } = updateDto;
    Object.assign(usuario, resto);

    return this.usuarioRepository.save(usuario);
  }

  // --------------------------------------------------------------
  // 7) BORRAR USUARIO
  // --------------------------------------------------------------
  async remove(id: number) {
    const usuario = await this.findOne(id);
    if (!usuario) return null;

    await this.usuarioRepository.remove(usuario);
    return usuario;
  }

  // --------------------------------------------------------------
  // 8) FAVORITOS
  // --------------------------------------------------------------
  async agregarFavorito(idUsuario: number, idPublicacion: number) {

    const usuario = await this.usuarioRepository.findOneBy({ idUsuario });
    if (!usuario) throw new NotFoundException('Usuario no encontrado');

    usuario.favoritos ??= [];

    // ✔ Si no está en favoritos → agregar
    if (!usuario.favoritos.includes(idPublicacion)) {
      usuario.favoritos.push(idPublicacion);
    }

    return this.usuarioRepository.save(usuario);
  }

  async quitarFavorito(idUsuario: number, idPublicacion: number) {
    const usuario = await this.usuarioRepository.findOneBy({ idUsuario });
    if (!usuario) throw new NotFoundException('Usuario no encontrado');

    // ✔ Filtrar para eliminar publicación
    usuario.favoritos = usuario.favoritos.filter(
      (id) => id !== idPublicacion,
    );

    return this.usuarioRepository.save(usuario);
  }

  async obtenerFavoritos(idUsuario: number) {
    const usuario = await this.usuarioRepository.findOneBy({ idUsuario });
    if (!usuario) throw new NotFoundException('Usuario no encontrado');

    return usuario.favoritos ?? [];
  }

  // --------------------------------------------------------------
  // 9) IMÁGENES DE USUARIO
  // --------------------------------------------------------------
  async actualizarImagenes(idUsuario: number, nuevasImagenes: string[]) {

    // ✔ Busca usuario
    const usuario = await this.usuarioRepository.findOne({
      where: { idUsuario },
    });

    if (!usuario)
      throw new NotFoundException('Usuario no encontrado');

    // ✔ Elimina imágenes viejas si existían
    if (usuario.imagenes && usuario.imagenes.length > 0) {
      for (const img of usuario.imagenes) {

        // Convierte URL pública → ruta real en disco
        const rutaArchivo = path.resolve(
          process.cwd(),
          img.replace('/uploads/', 'uploads/')
        );

        if (fs.existsSync(rutaArchivo)) {
          try {
            fs.unlinkSync(rutaArchivo); // ✔ Elimina archivo físicamente
            console.log(`🗑️ Imagen anterior eliminada: ${rutaArchivo}`);
          } catch (err) {
            console.error(`❌ Error eliminando ${rutaArchivo}:`, err);
          }
        }
      }
    }

    // ✔ Sobrescribe nuevas imágenes
    usuario.imagenes = Array.isArray(nuevasImagenes)
      ? nuevasImagenes
      : [nuevasImagenes];

    await this.usuarioRepository.save(usuario);

    return {
      message: 'Imágenes actualizadas',
      imagenes: nuevasImagenes,
    };
  }
}
