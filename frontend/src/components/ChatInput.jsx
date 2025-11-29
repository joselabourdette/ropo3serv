import { useState, useRef } from "react"; // Importa hooks de React: useState para estado y useRef para referencia a elementos del DOM
import { apiFetch, API_URL } from "../services/api"; // Importa la función apiFetch y la URL base de la API

export default function ChatInput({ idEmisor, idReceptor, onSent }) { // Componente que recibe idEmisor, idReceptor y callback onSent
  const [texto, setTexto] = useState(""); // Estado local para el contenido del input
  const inputRef = useRef(null); // Referencia al input para poder enfocarlo después de enviar

  const handleSend = async () => { // Función para enviar el mensaje
    if (!texto.trim()) return; // Si el texto está vacío, no hace nada
    
    const payload = { // Objeto con los datos del mensaje
      contenido: texto,
      idEmisor,
      idReceptor,
    };

    try {
      const nuevo = await apiFetch("/mensaje", { // Llamada POST a la API para crear el mensaje
        method: "POST",
        body: JSON.stringify(payload), // Convierte el payload a JSON
      });
      
      onSent(nuevo || { contenido: texto }); // Llama al callback pasando el mensaje nuevo o el local
      setTexto(""); // Limpia el input
      inputRef.current?.focus(); // Vuelve a enfocar el input
    } catch (err) { // Si ocurre un error
      console.error("Error enviando mensaje:", err); // Muestra error en consola
      onSent({ contenido: texto }); // Llama al callback aunque falle, mostrando el mensaje local
      setTexto(""); // Limpia el input
    }
  };

  const handleKey = (e) => { // Detecta tecla presionada
    if (e.key === "Enter") { // Si es Enter
      e.preventDefault(); // Evita el comportamiento por defecto (ej. salto de línea)
      handleSend(); // Envía el mensaje
    }
  };

  return (
    <div className="chat-input"> {/* Contenedor del input y botón */}
      <input
        ref={inputRef} // Asocia la referencia
        type="text"
        value={texto} // Valor del input
        onChange={(e) => setTexto(e.target.value)} // Actualiza el estado al escribir
        onKeyDown={handleKey} // Detecta Enter
        placeholder="Escribí tu mensaje..." // Placeholder
      />
      <button className="btn-enviar" onClick={handleSend}>Enviar</button> {/* Botón para enviar mensaje */}
    </div>
  );
}
