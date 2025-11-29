import { useAuth } from "../context/AuthContext"; // Importa el hook de autenticación

export default function ConversacionesList({ conversaciones, seleccionado, onSelect, mensajesNuevos }) {
  // Componente que muestra la lista de conversaciones del usuario
  const { usuario } = useAuth(); // Obtiene datos del usuario actual
  const idUsuario = usuario?.idUsuario; // ID del usuario logueado

  return (
    <div className="conversaciones-list"> {/* Contenedor principal de la lista */}
      {conversaciones.length === 0 && ( 
        // Si no hay conversaciones
        <div className="sin-conversaciones">No hay conversaciones todavía</div>
      )}
      
      {conversaciones.map(conv => 
        // Itera sobre cada conversación
        <div
          key={conv.idUsuario} // Key única para React
          className={`conv-item ${seleccionado?.idUsuario === conv.idUsuario ? "activo" : ""}`} 
          // Marca como activo si es la conversación seleccionada
          onClick={() => onSelect({ idUsuario: conv.idUsuario, nombreCompleto: conv.nombreCompleto })} 
          // Llama callback al seleccionar conversación
        >
          <div className="conv-avatar">
            {conv.nombreCompleto?.split(" ").map(n => n[0]).slice(0,2).join("")} 
            {/* Iniciales del nombre del usuario, máximo 2 letras */}
          </div>

          <div className="conv-meta"> {/* Contenedor de información de la conversación */}
            <div className="conv-nombre">
              {conv.nombreCompleto} {/* Nombre completo del otro usuario */}
              {mensajesNuevos[conv.idUsuario] && (
                <span className="nuevo-mensaje-indicador"></span> // 🔴 círculo rojo indicando mensaje nuevo
              )}
            </div>

            <div className="conv-ultimo"> {/* Último mensaje y fecha */}
              <span className="conv-ultimo-text">{conv.ultimoMensaje ?? ""}</span> 
              {/* Texto del último mensaje, si existe */}
              <span className="conv-fecha">{conv.ultimaFecha ? new Date(conv.ultimaFecha).toLocaleString() : ""}</span> 
              {/* Fecha del último mensaje, formateada */}
            </div>
          </div>
        </div>     
      )}
    </div>
  );
}
