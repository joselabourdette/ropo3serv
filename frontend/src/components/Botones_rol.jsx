import { useNavigate } from "react-router-dom"; 
// Hook para navegar programáticamente a otras rutas

import { useAuth } from "../context/AuthContext"; 
// Contexto para manejar estado global del usuario

import { apiFetch } from "../services/api"; 
// Función para hacer requests al backend

import "../assets/css/botones-rol.css"; 
// Estilos del componente

export default function BotonesRol() {
  const navigate = useNavigate(); 
  // Hook para redirigir al Home luego de asignar rol

  const { setUsuario } = useAuth(); 
  // Función para actualizar el estado global del usuario

  const handleRolSeleccionado = async (idRol) => {
    try {
      const idUsuario = localStorage.getItem("userId"); 
      // Obtenemos temporalmente el ID del usuario desde localStorage

      if (!idUsuario) {
        alert("No se encontró el ID del usuario."); 
        return; 
      }

      const data = await apiFetch("/auth/asignar-rol", {
        method: "POST",
        body: JSON.stringify({ idUsuario: Number(idUsuario), idRol }),
      }); 
      // Enviamos al backend la asignación del rol

      if (!data || !data.user) {
        alert(data.message || "Error al asignar el rol"); 
        return; 
      }

      // ✅ Guardamos el usuario actualizado
      localStorage.setItem("usuario", JSON.stringify(data.user)); 
      localStorage.removeItem("userId"); 
      setUsuario(data.user); 
      // Actualizamos el estado global del usuario

      // Redirigir al Home
      navigate("/"); 

    } catch (error) {
      console.error("Error al asignar el rol:", error);
      alert(error.message || "Ocurrió un error al asignar el rol"); 
    }
  };

  return (
    <div className="contenedor">
      <div className="cuadro-blanco">
        <h4>Elige tu rol</h4>
        <div className="botones">
          <button className="btn comun" onClick={() => handleRolSeleccionado(2)}>
            Cliente
          </button>
          <button className="btn profesional" onClick={() => handleRolSeleccionado(3)}>
            Profesional
          </button>
        </div>
      </div>
    </div>
  );
}
