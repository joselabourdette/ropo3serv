import {
  BadRequestException,       // Excepción para errores 400 (datos inválidos)
  Injectable,               // Decorador que marca esta clase como inyectable por NestJS
  NotFoundException,        // Excepción para errores 404 (no encontrado)
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm'; // Permite inyectar repositorios TypeORM
import { Repository } from 'typeorm';               // Clase base para trabajar con entidades
import { Profesional } from '../entities/profesional.entity'; // Entidad Profesional
import { Usuario } from '../../usuario/entities/usuario.entity'; // Entidad Usuario
import { Profesion } from '../../profesion/entities/profesion.entity'; // Entidad Profesion
import { ProfesionalProfesion } from '../entities/profesionalprofesion.entity'; // Tabla intermedia N:M
import { CreateProfesionalDto } from '../dto/create-profesional.dto'; // DTO para crear Profesional
import { UpdateProfesionalDto } from '../dto/update-profesional.dto'; // DTO para actualizar Profesional

const ROL_PROFESIONAL = 3; // Constante que define el ID de rol profesional

@Injectable() // Hace que el servicio pueda ser inyectado en otros módulos
export class ProfesionalService {
  constructor(
    @InjectRepository(Profesional)                // Inyectamos repo de Profesional
    private profesionalRepo: Repository<Profesional>,

    @InjectRepository(Usuario)                    // Repo de Usuario
    private usuarioRepo: Repository<Usuario>,

    @InjectRepository(Profesion)                  // Repo de Profesion
    private profesionRepo: Repository<Profesion>,

    @InjectRepository(ProfesionalProfesion)       // Repo de tabla intermedia
    private ppRepo: Repository<ProfesionalProfesion>,
  ) {}

  // ---------------------------------------------------------------
  // Crear profesional
  // ---------------------------------------------------------------
  async create(dto: CreateProfesionalDto): Promise<Profesional> {
    const usuario = await this.usuarioRepo.findOne({
      where: { idUsuario: dto.idUsuario },        // Busca el usuario dueño del perfil
      relations: ['rol', 'profesional'],          // Incluye rol y si ya tiene profesional
    });

    if (!usuario)
      throw new NotFoundException(`Usuario ${dto.idUsuario} no existe`); // Si no existe → 404

    if (!usuario.rol || usuario.rol.idRol !== ROL_PROFESIONAL)           // Valida rol correcto
      throw new BadRequestException(
        `El usuario ${dto.idUsuario} no posee el rol Profesional`,
      );

    if (usuario.profesional)                                            // Evita duplicar perfil
      throw new BadRequestException(`El usuario ya tiene un perfil profesional`);

    // Crea un objeto Profesional listo para guardar
    const profesional = this.profesionalRepo.create({
      usuario,                          // Relación directa con Usuario
      matricula: dto.matricula,         // Matricula recibida del dto
      descripcion: dto.descripcion,     // Descripción recibida
      calificacionPromedio: 0,          // Valor inicial
    });

    const saved = await this.profesionalRepo.save(profesional); // Lo guarda en DB

    // Si vienen profesiones → las asigna
    if (dto.profesionesIds?.length) {
      await this.asignarProfesiones(saved.idProfesional, dto.profesionesIds);
    }

    return this.findOne(saved.idProfesional); // Devuelve el profesional completo
  }

  // ---------------------------------------------------------------
  // Listar todos
  // ---------------------------------------------------------------
  findAll() {
    return this.profesionalRepo.find({
      relations: [
        'usuario',                   // Incluye info del usuario
        'usuario.rol',               // Incluye rol
        'profesiones',               // Relaciones intermedias
        'profesiones.profesion',     // Incluye nombres de profesiones
      ],
    });
  }

  // ---------------------------------------------------------------
  // Buscar por ID
  // ---------------------------------------------------------------
  async findOne(id: number) {
    const profesional = await this.profesionalRepo.findOne({
      where: { idProfesional: id },     // Busca por ID
      relations: [
        'usuario', 'usuario.rol',
        'profesiones', 'profesiones.profesion',
      ],
    });

    if (!profesional)
      throw new NotFoundException(`Profesional ${id} no encontrado`); // Si no existe → 404

    return profesional;
  }

  // ---------------------------------------------------------------
  // Buscar por ID de usuario
  // ---------------------------------------------------------------
  findByUsuario(idUsuario: number) {
    return this.profesionalRepo.findOne({
      where: { usuario: { idUsuario } },      // Relación inversa
      relations: ['usuario', 'profesiones', "profesiones.profesion"],
    });
  }

  // ---------------------------------------------------------------
  // Actualizar profesional
  // ---------------------------------------------------------------
  async update(
    id: number,
    dto: UpdateProfesionalDto,
  ): Promise<Profesional> {

    const profesional = await this.profesionalRepo.findOne({
      where: { idProfesional: id },           // Busca el profesional
      relations: ['usuario'],                 // Incluye usuario
    });

    if (!profesional)
      throw new NotFoundException(`Profesional ${id} no encontrado`);

    Object.assign(profesional, dto);          // Copia los cambios del dto → entidad

    const saved = await this.profesionalRepo.save(profesional); // Guarda cambios

    if (dto.profesionesIds?.length) {         // Si trae profesiones nuevas
      await this.asignarProfesiones(id, dto.profesionesIds);
    }

    return this.findOne(id);                  // Retorna la versión final
  }

  // ---------------------------------------------------------------
  // Eliminar profesional
  // ---------------------------------------------------------------
  async remove(id: number): Promise<void> {
    const profesional = await this.profesionalRepo.findOne({
      where: { idProfesional: id },
      relations: ['profesiones', 'publicaciones'], // Carga relaciones vinculadas
    });

    if (!profesional)
      throw new NotFoundException(`Profesional ${id} no encontrado`);

    await this.ppRepo.delete({ profesional: { idProfesional: id } }); // Elimina relaciones N:M

    // Si tiene publicaciones vinculadas → las elimina
    if (profesional.publicaciones?.length) {
      await this.profesionalRepo.manager
        .getRepository('publicacion')
        .delete({ profesional: { idProfesional: id } });
    }

    await this.profesionalRepo.remove(profesional); // Borra al profesional en sí
  }

  // ---------------------------------------------------------------
  // Asignar profesiones (tabla intermedia)
  // ---------------------------------------------------------------
  async asignarProfesiones(profesionalId: number, ids: number[]) {
    const profesional = await this.profesionalRepo.findOne({
      where: { idProfesional: profesionalId }, // Verifica existencia
    });

    if (!profesional)
      throw new NotFoundException('Profesional no encontrado');

    // Elimina relaciones actuales
    await this.ppRepo.delete({ profesional: { idProfesional: profesionalId } });

    // Crea nuevas relaciones una por una
    const relaciones = ids.map((idProfesion) =>
      this.ppRepo.create({
        profesional,                 // Relación con profesional
        profesion: { idProfesion },  // Relación con profesión por ID
      }),
    );

    return this.ppRepo.save(relaciones); // Guarda todas en DB
  }
}
