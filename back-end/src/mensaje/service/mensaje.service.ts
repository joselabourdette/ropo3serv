import { Injectable } from '@nestjs/common'; // Marca la clase como inyectable para NestJS (servicio)
import { InjectRepository } from '@nestjs/typeorm'; // Permite inyectar un repositorio de TypeORM
import { Repository } from 'typeorm'; // Repositorio genérico para operaciones CRUD
import { Mensaje } from '../entities/mensaje.entity'; // Entidad Mensaje
import { CreateMensajeDto } from '../dto/create-mensaje.dto'; // DTO para crear un mensaje
import { UpdateMensajeDto } from '../dto/update-mensaje.dto'; // DTO para actualizar un mensaje
import { Usuario } from '../../usuario/entities/usuario.entity'; // Entidad Usuario

@Injectable() // Permite inyectar este servicio en otros módulos (ej: controlador)
export class MensajeService {
  constructor(
    @InjectRepository(Mensaje) // Inyecta el repositorio de Mensaje
    private readonly mensajeRepository: Repository<Mensaje>, // Repositorio para manejar mensajes
    @InjectRepository(Usuario) // Inyecta el repositorio de Usuario
    private readonly usuarioRepository: Repository<Usuario>, // Repositorio para manejar usuarios
  ) {}

  async create(createMensajeDto: CreateMensajeDto) {
    const { contenido, idEmisor, idReceptor } = createMensajeDto; // Desestructuramos datos del DTO
    const emisor = await this.usuarioRepository.findOneBy({ idUsuario: idEmisor }); // Buscamos al emisor
    const receptor = await this.usuarioRepository.findOneBy({ idUsuario: idReceptor }); // Buscamos al receptor

    if (!emisor || !receptor) { // Validación: si no existe emisor o receptor
      throw new Error("Emisor o receptor no encontrado"); // Lanza error
    }

    const mensaje = this.mensajeRepository.create({ // Crea la entidad mensaje en memoria
      contenido,
      emisor,
      receptor,
    });

    return this.mensajeRepository.save(mensaje); // Guarda el mensaje en la base de datos
  }
  
  async findConversacion(idEmisor: number, idReceptor: number) {
    return this.mensajeRepository.find({ // Busca mensajes entre dos usuarios
      where: [
        { emisor: { idUsuario: idEmisor }, receptor: { idUsuario: idReceptor } },
        { emisor: { idUsuario: idReceptor }, receptor: { idUsuario: idEmisor } },
      ],
      relations: ['emisor', 'receptor'], // Incluye datos completos del emisor y receptor
      order: { fecha: 'ASC' }, // Ordena los mensajes por fecha ascendente
    });
  }
  
  findAll() {
    return this.mensajeRepository.find({ relations: ["emisor", "receptor"] }); // Retorna todos los mensajes con usuarios relacionados
  }

  findOne(id: number) {
    return this.mensajeRepository.findOne({ where: { idMensaje: id }, relations: ["emisor", "receptor"] }); // Retorna un mensaje por ID
  }

  async findConversaciones(idUsuario: number) {
    const mensajes = await this.mensajeRepository.find({ // Busca todos los mensajes donde el usuario participa
      where: [
        { emisor: { idUsuario } },
        { receptor: { idUsuario } },
      ],
      relations: ['emisor', 'receptor'],
      order: { fecha: 'DESC' }, // Orden descendente para tomar el último mensaje
    });

    const conversacionesMap = new Map<number, { // Map para guardar conversaciones únicas
      idUsuario: number;
      nombreCompleto: string;
      ultimoMensaje: string;
      ultimaFecha: Date;
    }>();

    for (const msg of mensajes) { // Itera mensajes
      let otroUsuario: Usuario | null = null;

      if (msg.emisor.idUsuario === idUsuario) { // Determina quién es el otro usuario
        otroUsuario = msg.receptor;
      } else {
        otroUsuario = msg.emisor;
      }

      if (!otroUsuario) continue; // Saltea si no hay otro usuario

      if (!conversacionesMap.has(otroUsuario.idUsuario)) { // Guarda solo el último mensaje por conversación
        conversacionesMap.set(otroUsuario.idUsuario, {
          idUsuario: otroUsuario.idUsuario,
          nombreCompleto: otroUsuario.nombreCompleto,
          ultimoMensaje: msg.contenido,
          ultimaFecha: msg.fecha,
        });
      }
    }

    return Array.from(conversacionesMap.values()).sort( // Devuelve un array ordenado por fecha descendente
      (a, b) => new Date(b.ultimaFecha).getTime() - new Date(a.ultimaFecha).getTime()
    );
  }

  async update(id: number, updateMensajeDto: UpdateMensajeDto) {
    await this.mensajeRepository.update(id, updateMensajeDto); // Actualiza mensaje por ID
    return this.findOne(id); // Retorna el mensaje actualizado
  }

  async remove(id: number) {
    return this.mensajeRepository.delete(id); // Elimina mensaje por ID
  }
}
