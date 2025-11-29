import { useState, useEffect, useRef } from "react"; // Importa hooks de React: estado, efecto y referencias al DOM
import { apiFetch, API_URL } from "../services/api"; // Importa la función apiFetch y URL base de la API

export default function ChatModal({ receptor, onClose, idReceptor, idEmisor }) { 
  // Componente modal de chat que recibe nombre del receptor, función para cerrar, y IDs de emisor y receptor
  const [mensaje, setMensaje] = useState(receptor === "Administrador ROPO" ? "" : "Estoy interesado en tu publicación."); 
  // Estado para el texto del input, inicial diferente si es administrador o usuario
  const [mensajes, setMensajes] = useState([]); // Estado para almacenar los mensajes cargados
  const inputRef = useRef(null); // Referencia al input para poder enfocarlo
  const chatWindowRef = useRef(null); // Referencia al contenedor del chat para hacer scroll automático

  // Cargar los mensajes al abrir el chat
  useEffect(() => {
    if (!idEmisor || !idReceptor) return; // Si no hay IDs, no hace nada

    const fetchMensajes = async () => { // Función para obtener mensajes desde el backend
      try {
        const data = await apiFetch(`/mensaje/conversacion/${idEmisor}/${idReceptor}`); 
        // Llamada a la API para traer la conversación

        setMensajes(
          data.map((m) => ({ // Mapea los mensajes recibidos
            tipo: m.emisor.idUsuario === idEmisor ? "emisor" : "receptor", // Define si es del emisor o receptor
            texto: m.contenido, // Guarda el texto del mensaje
          }))
        );
      } catch (error) {
        console.error("Error cargando mensajes:", error); // Muestra error si falla
      }
    };

    fetchMensajes(); // Ejecuta la carga de mensajes
    inputRef.current?.focus(); // Enfoca el input al abrir el chat
  }, [idEmisor, idReceptor]); // Se ejecuta al cambiar los IDs

  // Scroll automático al final cuando se actualizan los mensajes
  useEffect(() => {
    chatWindowRef.current?.scrollTo({ // Hace scroll al final
      top: chatWindowRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [mensajes]); // Se ejecuta cada vez que cambian los mensajes

  // Función para enviar mensaje
  const handleSend = async () => {
    if (mensaje.trim() === "") return; // No envía si el input está vacío

    const nuevoMensaje = { // Crea objeto con datos del mensaje
      contenido: mensaje,
      idEmisor,
      idReceptor,
    };

    try {
      await apiFetch("/mensaje", { // Llamada POST a la API para enviar mensaje
        method: "POST",
        body: JSON.stringify(nuevoMensaje), // Convierte a JSON
      });

      setMensajes((prev) => [...prev, { tipo: "emisor", texto: mensaje }]); 
      // Agrega el mensaje al estado local como emisor
      setMensaje(""); // Limpia el input
      inputRef.current?.focus(); // Vuelve a enfocar el input
    } catch (error) {
      console.error("Error enviando mensaje:", error); // Muestra error si falla
    }
  };

  const handleKeyPress = (e) => { // Detecta teclas
    if (e.key === "Enter") { // Si se presiona Enter
      e.preventDefault(); // Evita salto de línea
      handleSend(); // Envía el mensaje
    }
  };

  return (
    <div className="modal-overlay"> {/* Fondo oscuro del modal */}
      <div className="chat-modal"> {/* Contenedor principal del chat */}
        <div className="chat-header"> {/* Header del modal */}
          <h2>Chat con {receptor}</h2> {/* Título con nombre del receptor */}
          <button className="btn-cerrar" onClick={onClose}>✖</button> {/* Botón para cerrar modal */}
        </div>

        <div className="chat-window" ref={chatWindowRef}> {/* Contenedor de mensajes */}
           <div className="mensaje mensaje-receptor">
              Hola, ¿en qué puedo ayudarte? {/* Mensaje inicial fijo del sistema */}
            </div>
            
          {mensajes.map((m, index) => ( // Itera sobre los mensajes
            <div key={index} className={`mensaje mensaje-${m.tipo}`}> {/* Clase según tipo */}
              {m.texto} {/* Muestra el contenido */}
            </div>
          ))}
        </div>

        <div className="chat-input"> {/* Contenedor del input y botón */}
          <input
            ref={inputRef} // Asocia la referencia
            type="text"
            value={mensaje} // Valor del input
            onChange={(e) => setMensaje(e.target.value)} // Actualiza el estado al escribir
            onKeyDown={handleKeyPress} // Detecta Enter
            placeholder="Escribí tu mensaje..." // Placeholder
          />
          <button className="btn-enviar" onClick={handleSend}> {/* Botón para enviar */}
            Enviar
          </button>
        </div>
      </div>
    </div>
  );
}
