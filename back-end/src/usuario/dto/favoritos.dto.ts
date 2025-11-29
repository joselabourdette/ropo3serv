import { IsNumber } from 'class-validator';     // Importa el decorador IsNumber para validar que un campo sea numérico

// =============================
// DTO para AGREGAR un favorito
// =============================
export class AddFavoritoDto {
  @IsNumber()                                 // Valida que idPublicacion sea un número → evita errores y peticiones corruptas
  idPublicacion: number;                      // Campo que recibirá el id de la publicación a agregar a favoritos
}

// =============================
// DTO para QUITAR un favorito
// =============================
export class RemoveFavoritoDto {
  @IsNumber()                                 // Valida que idPublicacion sea numérico antes de enviar la petición al servicio
  idPublicacion: number;                      // Campo que recibirá el id de la publicación a remover de favoritos
}