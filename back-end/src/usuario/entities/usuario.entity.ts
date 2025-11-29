import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm'; // ✔ Decoradores de TypeORM para definir tablas y relaciones

// ✔ Importación de las entidades relacionadas
import { Rol } from '../../rol/entities/rol.entity';
import { Cliente } from '../../cliente/entities/cliente.entity';
import { Profesional } from '../../profesional/entities/profesional.entity';
import { Mensaje } from '../../mensaje/entities/mensaje.entity';

@Entity('Usuario') // ✔ Nombre de la tabla en la base de datos
export class Usuario {

  @PrimaryGeneratedColumn() // ✔ ID autoincremental
  idUsuario: number;

  @Column({ length: 100 }) // ✔ Nombre completo del usuario
  nombreCompleto: string;

  @Column({ length: 100 }) // ✔ Username único (aunque no está marcado como unique aquí)
  nombreDeUsuario: string;

  @Column({ length: 150, unique: true }) // ✔ Email único
  email: string;

  @Column({ length: 255 }) // ✔ Contraseña hasheada
  contrasena: string;

  @Column({ type: 'simple-array', nullable: true })
  imagenes?: string[]; 
  // ✔ Guarda array de strings en una sola columna usando comas
  // Ejemplo: "/img1.jpg,/img2.jpg"

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  fechaRegistro: Date;
  // ✔ Fecha de registro automática generada por MySQL

  @Column({ type: 'json', nullable: true })
  favoritos: number[];
  // ✔ Guarda IDs de publicaciones favoritas como array JSON
  // Ejemplo: [5, 12, 33]

  // --------------------------------------------------------
  // RELACIÓN CON ROL
  // --------------------------------------------------------
  @ManyToOne(() => Rol, (rol) => rol.usuarios, { nullable: true })
  @JoinColumn({ name: 'idRol' }) 
  rol: Rol | null;
  // ✔ Muchos usuarios pueden tener un rol
  // ✔ Se guarda la FK en la columna idRol
  // ✔ Puede ser null (usuario sin rol asignado)

  // --------------------------------------------------------
  // RELACIÓN UNO A UNO CON CLIENTE
  // --------------------------------------------------------
  @OneToOne(() => Cliente, (cliente) => cliente.usuario, {
    nullable: true,
  })
  cliente: Cliente | null;
  // ✔ Si el rol es cliente → tabla Cliente almacena más info
  // ✔ Relación opcional (no todos los usuarios son clientes)

  // --------------------------------------------------------
  // RELACIÓN UNO A UNO CON PROFESIONAL
  // --------------------------------------------------------
  @OneToOne(() => Profesional, (profesional) => profesional.usuario, {
    nullable: true,
  })
  profesional: Profesional | null;
  // ✔ Si el rol es profesional → tabla Profesional almacena datos extra
  // ✔ Relación opcional

  // --------------------------------------------------------
  // MENSAJERÍA
  // --------------------------------------------------------
  @OneToMany(() => Mensaje, (mensaje) => mensaje.emisor)
  mensajesEnviados: Mensaje[];
  // ✔ Un usuario puede enviar muchos mensajes

  @OneToMany(() => Mensaje, (mensaje) => mensaje.receptor)
  mensajesRecibidos: Mensaje[];
  // ✔ Un usuario puede recibir muchos mensajes

  // --------------------------------------------------------
  // VERIFICACIÓN DE EMAIL
  // --------------------------------------------------------
  @Column({ type: 'varchar', length: 255, nullable: true })
  tokenVerificacion: string | null;
  // ✔ Token temporal para verificar email o cambiar contraseña

  @Column({ default: false })
  verificado: boolean;
  // ✔ true = email confirmado
}
