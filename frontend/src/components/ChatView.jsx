import { useState, useEffect, useRef } from "react"; // Importa hooks de React: estado, efecto y referencias al DOM
import ChatInput from "./ChatInput"; // Importa componente para enviar mensajes
import { apiFetch } from "../services/api"; // Función para hacer llamadas a la API

export default function ChatView({ idEmisor, idReceptor, receptorNombre, onNuevoMensaje = () => {}, refrescarConversaciones }) {
  // Componente que muestra la conversación entre dos usuarios
  const [mensajes, setMensajes] = useState([]); // Estado para almacenar los mensajes
  const [loading, setLoading] = useState(true); // Estado para controlar la carga inicial
  const chatWindowRef = useRef(null); // Referencia al contenedor de mensajes para scroll automático

  const scrolledRef = useRef(false); // Ref para saber si ya hicimos scroll al final

  // Función para traer mensajes desde la API
  const fetchMensajes = async () => {
    if (!idEmisor || !idReceptor) return; // Si no hay IDs, no hace nada
    try {
      const data = await apiFetch(`/mensaje/conversacion/${idEmisor}/${idReceptor}`); 
      // Llama al endpoint para traer la conversación
      const ordenados = data.sort((a,b) => new Date(a.fecha) - new Date(b.fecha)); 
      // Ordena los mensajes por fecha ascendente

      // Detectar mensajes nuevos para indicador, no para scroll
      if (ordenados.length > mensajes.length) {
        const ultimo = ordenados[ordenados.length - 1]; // Toma el último mensaje
        if (ultimo.emisor?.idUsuario !== idEmisor) { // Si no fue enviado por el usuario actual
          onNuevoMensaje(ultimo); // Llama a callback para notificar nuevo mensaje
        }
      }

      setMensajes(ordenados); // Actualiza estado de mensajes
    } catch (err) {
      console.error(err); // Muestra errores en consola
    } finally {
      setLoading(false); // Indica que terminó la carga
    }
  };

  // Polling: actualiza conversación cada 3 segundos
  useEffect(() => {
    fetchMensajes(); // Carga inicial
    const interval = setInterval(fetchMensajes, 3000); // Intervalo cada 3s
    return () => clearInterval(interval); // Limpia intervalo al desmontar
  }, [idEmisor, idReceptor]); // Se ejecuta cuando cambian los IDs

  // Scroll al final solo una vez al cargar la conversación
  useEffect(() => {
    if (!mensajes.length) return; // No hacer nada si no hay mensajes

    if (!scrolledRef.current) { // Solo la primera vez
      const cont = chatWindowRef.current; // Contenedor del chat
      if (cont) {
        requestAnimationFrame(() => { // Espera a renderizar antes de hacer scroll
          cont.scrollTo({ top: cont.scrollHeight, behavior: "smooth" }); // Hace scroll al final
        });
      }
      scrolledRef.current = true; // Marcamos que ya hicimos scroll inicial
    }
  }, [mensajes, idReceptor]); // Se ejecuta cuando cambian los mensajes o el receptor

  // Maneja cuando se envía un mensaje
  const handleMessageSent = (nuevo) => {
    const mensajeConId = {
      ...nuevo, // Copia de la información del mensaje
      emisor: { idUsuario: idEmisor }, // Define emisor
      fecha: nuevo.fecha || new Date().toISOString(), // Si no tiene fecha, agrega la actual
    };
    setMensajes(prev => [...prev, mensajeConId]); // Agrega mensaje al estado

    if (refrescarConversaciones) { // Si se pasa función de refrescar
      refrescarConversaciones(); // Llama a la función para actualizar lista de conversaciones
    }

    // Solo hacer scroll si estamos cerca del final
    const cont = chatWindowRef.current;
    if (cont) {
      const cercaDelFinal = cont.scrollHeight - cont.scrollTop - cont.clientHeight < 100;
      if (cercaDelFinal) { // Si estamos al final
        setTimeout(() => { // Pequeño delay para asegurar render
          cont.scrollTo({ top: cont.scrollHeight, behavior: "smooth" }); // Hace scroll al final
        }, 50);
      }
    }
  };

  return (
    <div className="chat-contenedor"> {/* Contenedor principal del chat */}
      <div className="chat-header-panel"> {/* Header con nombre del receptor */}
        <h3>{receptorNombre}</h3>
      </div>

      <div className="chat-window" ref={chatWindowRef}> {/* Ventana de mensajes */}
        {loading ? ( // Mientras carga
          <p className="loading-msg">Cargando conversación...</p>
        ) : mensajes.length === 0 ? ( // Si no hay mensajes
          <p className="sin-mensajes">Aún no hay mensajes con este usuario.</p>
        ) : ( // Render de mensajes
          mensajes.map(m => {
            const isEmisor = m.emisor?.idUsuario === idEmisor; // Determina si el mensaje es del usuario actual
            return (
              <div key={m.idMensaje ?? Math.random()} 
                   className={`mensaje ${isEmisor ? "mensaje-emisor" : "mensaje-receptor"}`}> 
                {/* Asigna clase según emisor */}
                <div className="mensaje-texto">{m.contenido}</div> {/* Contenido del mensaje */}
                <div className="mensaje-fecha">{m.fecha ? new Date(m.fecha).toLocaleString() : ""}</div> 
                {/* Fecha formateada */}
              </div>
            );
          })
        )}
      </div>

      <ChatInput idEmisor={idEmisor} idReceptor={idReceptor} onSent={handleMessageSent} /> 
      {/* Componente input para enviar mensajes */}
    </div>
  );
}
