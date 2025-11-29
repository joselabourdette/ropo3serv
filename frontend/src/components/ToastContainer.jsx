import { useState, useEffect } from "react"; // Hooks para estado y efectos

export default function ToastContainer() { // Componente contenedor de notificaciones
  const [toasts, setToasts] = useState([]); // Estado para guardar los toasts activos

  // Función global para mostrar un toast
  window.showToast = (message, type = "success", duration = 3000) => { // Se asigna a window para usarla en toda la app
    const id = Date.now(); // ID único basado en timestamp
    setToasts((prev) => [...prev, { id, message, type }]); // Agrega un nuevo toast al estado
    setTimeout(() => { // Después de 'duration' ms
      setToasts((prev) => prev.filter((t) => t.id !== id)); // Elimina el toast expirado
    }, duration);
  };

  return (
    <div id="toast-container" className="toast-container"> {/* Contenedor principal de los toasts */}
      {toasts.map((t) => ( // Renderiza todos los toasts activos
        <div key={t.id} className={`toast ${t.type}`}> {/* Asigna clase según tipo */}
          {t.message} {/* Muestra el mensaje */}
        </div>
      ))}
    </div>
  );
}
