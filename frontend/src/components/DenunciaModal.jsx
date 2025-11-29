import { useState } from "react"; // Importa useState para manejar estados locales
import { apiFetch } from "../services/api"; // Importa función para hacer peticiones al backend

export default function DenunciaModal({ isOpen, onClose, publicacionId, idEmisor }) {
  // Componente modal para enviar denuncias sobre una publicación
  const [motivo, setMotivo] = useState(""); // Estado para el motivo seleccionado
  const [detalle, setDetalle] = useState(""); // Estado para detalle opcional

  if (!isOpen) return null; // Si el modal no está abierto, no renderiza nada

  const handleSubmit = async () => { // Función para enviar la denuncia
    if (!motivo) { // Validación: debe seleccionar un motivo
      showToast("❌ Seleccioná un motivo antes de enviar.", "error"); 
      return;
    }

    // Crear el contenido del mensaje de denuncia
    const contenido = `🚩 Denuncia sobre publicación #${publicacionId}\nMotivo: ${motivo}\nDetalle: ${detalle || "(sin detalle)"}`;

    const nuevoMensaje = {
      contenido,
      idEmisor,  // El usuario que denuncia
      idReceptor: 1, // Administrador
    };

    try {
      const res = await apiFetch("/mensaje", { // Envia la denuncia al backend
        method: "POST",
        body: JSON.stringify(nuevoMensaje),
      });

      showToast("✅ Denuncia enviada correctamente al administrador."); // Mostrar feedback
      setTimeout(() => { 
        setMotivo(""); // Limpiar estado motivo
        setDetalle(""); // Limpiar estado detalle
        onClose(); // Cierra el modal
      }, 1000); // Espera 1s para que se vea el toast antes de cerrar
    } catch (error) { // Manejo de errores
      console.error("Error enviando denuncia:", error);
      showToast("❌ Ocurrió un error al enviar la denuncia.", "error");
    }
  };

  return (
    <div className="modal-overlay"> {/* Fondo oscuro del modal */}
      <div className="chat-modal"> {/* Contenedor del modal */}
        <div className="chat-header"> {/* Header con título y botón de cerrar */}
          <h2>🚩 Denunciar publicación</h2>
          <button className="btn-cerrar" onClick={onClose}>✖</button>
        </div>

        <div className="chat-window denuncia-window"> {/* Contenido del modal */}
          <p className="texto-intro">
            Si encontrás contenido inapropiado, ofensivo o engañoso, podés enviar una denuncia.
          </p>

          <label className="label-denuncia">Motivo:</label>
          <select
            className="select-stilo"
            value={motivo} // Controlado por estado motivo
            onChange={(e) => setMotivo(e.target.value)} // Actualiza estado al cambiar
          >
            <option value="">-- Seleccioná un motivo --</option>
            <option value="spam">Spam</option>
            <option value="ofensivo">Contenido ofensivo</option>
            <option value="engano">Engaño / estafa</option>
            <option value="otro">Otro</option>
          </select>

          <label className="label-denuncia">Detalle (opcional):</label>
          <textarea
            className="textarea-stilo"
            rows="8"
            value={detalle} // Controlado por estado detalle
            onChange={(e) => setDetalle(e.target.value)} // Actualiza detalle al escribir
            placeholder="Explicá el problema..."
          />

          <div className="chat-input denuncia-actions"> {/* Botones de acción */}
            <button className="btn-enviar" onClick={handleSubmit}>Enviar denuncia</button>
            <button className="btn-enviar" onClick={onClose}>Cancelar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
