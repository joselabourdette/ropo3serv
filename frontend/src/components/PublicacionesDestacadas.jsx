// // components/Publicaciones.tsx

import { useState, useEffect } from "react";
// Importa hooks para manejar estado y efectos en React

import { Link } from "react-router-dom";
// Permite navegar a páginas de detalle usando enlaces con router

import { apiFetch, API_URL } from "../services/api";
// apiFetch: función personalizada para hacer peticiones HTTP al backend
// API_URL: baseURL del servidor, necesario para armar rutas de imágenes


export default function PublicacionesDestacadas() {

  const [publicaciones, setPublicaciones] = useState([]);
  // Estado que almacenará las publicaciones filtradas, agrupadas y ordenadas

  const [loading, setLoading] = useState(true);
  // Indica si estamos cargando datos desde el backend


  // Función para formatear la ubicación
  const formatUbicacion = (ubicacion) => {
    // Si no existe, devuelve texto por defecto
    if (!ubicacion) return "Sin ubicación";

    // Reemplaza guiones bajos por espacios (ej: "Buenos_Aires" → "Buenos Aires")
    return ubicacion.replace(/_/g, " ");
  };


  // useEffect para montar el componente y llamar al backend
  useEffect(() => {
    const fetchPublicaciones = async () => {
      try {
        // Petición HTTP al backend ××× (cumple requisito de conectar frontend–backend)
        const data = await apiFetch("/publicacion");

        // Agrupar por profesional (solo una publicación por profesional)
        const agrupadas = Object.values(
          data.reduce((acc, pub) => {
            const prof = pub.profesional;
            // Si la publicación no tiene profesional asociado, se ignora
            if (!prof?.idProfesional) return acc;

            const idProf = prof.idProfesional;
            const promedio = parseFloat(prof.calificacionPromedio || 0);
            // Convierte promedio a número válido

            const cantidad = prof.cantidadCalificaciones || 0;
            // Obtiene cantidad de opiniones


            // Si aún no guardamos una para ese profesional
            // O si esta tiene mejor calificación
            // O si empata pero tiene más calificaciones
            if (
              !acc[idProf] ||
              promedio > parseFloat(acc[idProf].profesional.calificacionPromedio || 0) ||
              (
                promedio === parseFloat(acc[idProf].profesional.calificacionPromedio || 0) &&
                cantidad > (acc[idProf].profesional.cantidadCalificaciones || 0)
              )
            ) {
              acc[idProf] = pub;
              // Guarda esa publicación como la "representante" del profesional
            }

            return acc;
          }, {})
        );


        // Ordenar de mayor a menor calificación promedio
        agrupadas.sort((a, b) => {
          const promA = parseFloat(a.profesional?.calificacionPromedio || 0);
          const promB = parseFloat(b.profesional?.calificacionPromedio || 0);

          const cantA = a.profesional?.cantidadCalificaciones || 0;
          const cantB = b.profesional?.cantidadCalificaciones || 0;

          // Orden principal: calificación
          if (promB !== promA) return promB - promA;

          // Empate → ordenar por más cantidad de opiniones
          return cantB - cantA;
        });


        // Mostrar solo las 8 mejores (opcional, lo dejaste comentado)
        const top8 = agrupadas.slice(0, 8);

        setPublicaciones(agrupadas);
        // Guarda las publicaciones en el estado principal

      } catch (error) {
        // Manejo de errores en peticiones HTTP ××× (cumple requisito)
        console.error("Error:", error);
      } finally {
        setLoading(false);
        // Termina estado de carga sí o sí, falle o no
      }
    };

    fetchPublicaciones();
    // Llama a la función cuando se monta el componente
  }, []);

  

  // Si está cargando la respuesta del servidor
  if (loading) return <p>Cargando publicaciones...</p>;

  // Si no se encontraron publicaciones
  if (publicaciones.length === 0) return <p>No hay publicaciones</p>;

  
  return (
    <div className="contenido-p">
      
      <h3 className="Destacados">Publicaciones Destacadas</h3>;
      {/* Título del bloque */}

        <div className="publicaciones-grid">
        {/* Grid visual que contendrá todas las cards */}

          {publicaciones.map((pub) => {

            // Seleccionar imagen principal de la publicación
            const imgSrc =
              pub.imagenes && pub.imagenes.length > 0
                ? `${API_URL}/${pub.imagenes[0].replace(/^\/?/, "")}`
                // Asegura que no haya doble barra en la URL
                : `/imagenes/placeholder.jpg`;
                // Si no tiene imágenes, usa un placeholder


            return (
              <Link
                to={`/publicacion/${pub.idPublicacion}`}
                // Redirige a la página de detalle de la publicación

                state={{ publicacion: pub }}
                // Envía el objeto completo como estado (no obligatorio, pero útil)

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
                    {/* Se muestra ubicación formateada */}
                  </p>

                  <p className="solicitante">
                    Nombre: {pub.profesional?.usuario?.nombreCompleto || "Anónimo"}
                    {/* Muestra nombre del profesional o un fallback */}
                  </p>

                </div>

              </Link>
            );
          })}

        </div>
      </div>
  );
}
