import { useState, useEffect } from "react";
// Importa hooks de React: useState para estado y useEffect para efectos secundarios

import { Link } from "react-router-dom";
// Importa Link para navegar entre rutas internas sin recargar la página

import { useAuth } from "../context/AuthContext";
// Hook personalizado para acceder al usuario logueado y token de autenticación

import { apiFetch, API_URL } from "../services/api";
// Función para hacer peticiones HTTP a la API y la URL base del backend

export default function FavoritosPage() {
  const { usuario, token } = useAuth(); 
  // Obtiene el usuario y token desde el contexto de autenticación
  const usuarioId = usuario?.idUsuario; 
  // Extrae el id del usuario logueado
  const [publicaciones, setPublicaciones] = useState([]); 
  // Estado para almacenar las publicaciones favoritas
  const [loading, setLoading] = useState(true); 
  // Estado de carga inicial

  // Función para formatear ubicaciones: reemplaza "_" por espacio y pasa a mayúsculas
  const formatUbicacion = (ubicacion = "") => {
    return ubicacion.replace(/_/g, " ").toUpperCase();
  };

  // Efecto para cargar favoritos al montar el componente o cambiar usuario/token
  useEffect(() => {
    if (!usuarioId || !token) return; 
    // Si no hay usuario o token, no hace nada

    const cargarFavoritos = async () => {
      try {
        // Llama al endpoint para obtener los favoritos del usuario
        const data = await apiFetch(`/usuario/${usuarioId}/favoritos`);
        console.log("Favoritos =>", data);

        // Extrae los IDs de las publicaciones: puede ser un objeto o directamente un número
        const idList = data.map(fav => fav.idPublicacion ?? fav);

        // Llama a la API para obtener los datos completos de cada publicación
        const pubs = await Promise.all(
          idList.map(idPub => apiFetch(`/publicacion/${idPub}`))
        );

        setPublicaciones(pubs); 
        // Guarda las publicaciones en el estado
      } catch (err) {
        console.error("Error cargando favoritos:", err);
        // Maneja errores de la API
      } finally {
        setLoading(false); 
        // Finaliza el estado de carga
      }
    };

    cargarFavoritos();
  }, [usuarioId, token]);
  // Se ejecuta cada vez que cambian usuarioId o token

  if (loading) return <p>Cargando favoritos...</p>; 
  // Muestra mensaje mientras carga

  return (
    <div className="contenedor-sitio">
      <div className="contenido-favoritos">
        {/* Muestra mensaje si no hay favoritos */}
        {publicaciones.length === 0 ? (
          <p>No tienes publicaciones guardadas en favoritos</p>
        ) : (
          <div className="publicaciones-grid">
            {publicaciones.map((pub) => {
              if (!pub) return null; 
              // Protege contra publicaciones nulas

              // Determina la URL de la imagen principal
              const imgSrc =
                pub.imagenes && pub.imagenes.length > 0
                  ? `${API_URL}/${pub.imagenes[0].replace(/^\/?/, "")}`
                  : `/imagenes/placeholder.jpg`;

              return (
                <Link
                  to={`/publicacion/${pub.idPublicacion}`}
                  state={{ publicacion: pub }} 
                  className="post-card" 
                  key={pub.idPublicacion}
                >
                  <div className="post-img">
                    <img src={imgSrc} alt={pub.titulo} />
                  </div>
                  <div className="post-info">
                    <h4>{pub.titulo}</h4>
                    <p className="ubicacion">
                      Ubicación: {formatUbicacion(pub.ubicacion)}
                    </p>
                    <p className="solicitante">
                      Nombre: {pub.profesional?.usuario?.nombreCompleto}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
