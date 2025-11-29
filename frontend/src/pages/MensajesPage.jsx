import { useState, useEffect } from "react";
// Importa hooks de React: useState para estado y useEffect para efectos secundarios

import { useAuth } from "../context/AuthContext";
// Hook personalizado para obtener datos del usuario logueado

import ConversacionesList from "../components/ConversacionesList";
// Componente para mostrar la lista de conversaciones en la barra lateral

import ChatView from "../components/ChatView";
// Componente para mostrar los mensajes de una conversación seleccionada

import { apiFetch, API_URL } from "../services/api";
// Función para hacer peticiones HTTP al backend y la URL base

export default function MensajesPage() {
  const { usuario } = useAuth();
  const idUsuario = usuario?.idUsuario; 
  // Extrae el ID del usuario logueado

  const [conversaciones, setConversaciones] = useState([]);
  // Estado que guarda todas las conversaciones del usuario
  const [seleccionado, setSeleccionado] = useState(null);
  // Estado que indica la conversación actualmente seleccionada
  const [mensajesNuevos, setMensajesNuevos] = useState({});
  // Objeto que mantiene indicadores de mensajes nuevos por ID de usuario

  const handleSelect = (conv) => {
    setSeleccionado(conv); 
    // Cuando se selecciona una conversación, se actualiza el estado
  };

  // Limpia el indicador de mensaje nuevo al seleccionar una conversación
  useEffect(() => {
    if (!seleccionado) return;
    setMensajesNuevos(prev => {
      const copy = { ...prev };
      delete copy[seleccionado.idUsuario];
      return copy;
    });
  }, [seleccionado]);

   // Carga conversaciones iniciales al montar el componente o cambiar usuario
  useEffect(() => {
    if (!idUsuario) return;

    const fetchConversaciones = async () => {
      try {
        const data = await apiFetch(`/mensaje/conversaciones/${idUsuario}`);
        // Trae la lista de conversaciones del backend
        const conversacionesData = (Array.isArray(data) ? data : []);
        setConversaciones(conversacionesData);

        if (!seleccionado && conversacionesData.length > 0) {
          // Selecciona automáticamente la primera conversación si no hay ninguna activa
          setSeleccionado({
            idUsuario: conversacionesData[0].idUsuario,
            nombreCompleto: conversacionesData[0].nombreCompleto,
          });
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchConversaciones();
  }, [idUsuario]);

    // Polling para detectar mensajes nuevos cada 3 segundos
  useEffect(() => {
    if (!idUsuario) return;

    const interval = setInterval(async () => {
      try {
        const conversacionesData = await apiFetch(`/mensaje/conversaciones/${idUsuario}`);
        const conversacionesArray = (Array.isArray(conversacionesData) ? conversacionesData : []);

        setConversaciones(prev => {
          const nuevosIndicadores = {};

          conversacionesArray.forEach(conv => {
            const previa = prev.find(p => p.idUsuario === conv.idUsuario);
            const fechaPrev = previa?.ultimaFecha;
            const fechaAct = conv?.ultimaFecha;

            if (previa && fechaPrev !== fechaAct) {
              // Si hay un mensaje nuevo y no es la conversación activa
              if (seleccionado?.idUsuario !== conv.idUsuario) {
                nuevosIndicadores[conv.idUsuario] = true;
              }
            }
          });

          if (Object.keys(nuevosIndicadores).length > 0) {
            setMensajesNuevos(prevNuevos => ({ ...prevNuevos, ...nuevosIndicadores }));
          }

          return conversacionesArray; 
          // Actualiza el estado de conversaciones
        });
      } catch (err) {
        console.error("Error en polling de conversaciones:", err);
      }
    }, 3000);

    return () => clearInterval(interval); 
    // Limpia el intervalo al desmontar
  }, [idUsuario, seleccionado?.idUsuario]);

  return (
    <div className="pagina mensajes-page">
      <div className="mensajes-layout">
        <aside className="sidebar-conversaciones">
          <div className="sidebar-header-m">
            <h3>Mensajes</h3>
          </div>
          <ConversacionesList
            conversaciones={conversaciones}
            seleccionado={seleccionado}
            onSelect={handleSelect}
            mensajesNuevos={mensajesNuevos}
          />
            {/* Componente de la lista de conversaciones con indicadores de mensajes nuevos */}
        </aside>

        <main className="panel-chat">
          {seleccionado ? (
            <ChatView
              key={seleccionado.idUsuario} 
              idEmisor={idUsuario}
              idReceptor={seleccionado.idUsuario}
              receptorNombre={seleccionado.nombreCompleto}
              onNuevoMensaje={(mensaje) => {
                const emisorId = mensaje?.emisor?.idUsuario;
                if (!emisorId || emisorId === idUsuario) return;

                // Solo marcar mensaje nuevo si no es la conversación activa
                if (seleccionado?.idUsuario !== emisorId) {
                  setMensajesNuevos(prev => ({ ...prev, [emisorId]: true }));
                }
              }}
               refrescarConversaciones={async () => {
                const data = await apiFetch(`/mensaje/conversaciones/${idUsuario}`);
                setConversaciones(data);
              }}
            />
          ) : (
            <div className="chat-vacio">
              <p>Seleccioná una conversación a la izquierda para comenzar</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
