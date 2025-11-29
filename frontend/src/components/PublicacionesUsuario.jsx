import { useEffect, useState } from "react";
// useState → para guardar publicaciones obtenidas
// useEffect → para cargar los datos cuando cambia ids o publicaciones

import { Link } from "react-router-dom";
// Link → navegación al detalle de cada publicación

import { apiFetch, API_URL } from "../services/api"; 
// apiFetch → wrapper que incluye token, headers, manejo de errores
// API_URL → base URL del backend para cargar imágenes


export default function PublicacionesUsuario({ ids = [], publicaciones = [] }) {
  // Componente que recibe:
  // - ids: lista de IDs de publicaciones (favoritos)
  // - publicaciones: lista directa de objetos de publicaciones
  // Se usa uno u otro, dependiendo de qué se pase

  const [pubs, setPubs] = useState([]);
  // Estado local donde se guardarán las publicaciones finales (fetch o props)


  useEffect(() => {
    // Cuando ids o publicaciones cambian → recarga el contenido

    // 🔹 Si se pasaron publicaciones directamente, no hace falta pedir al backend
    if (publicaciones.length > 0) {
      setPubs(publicaciones);      // Carga inmediata sin fetch
      return;                      // Sale del effect
    }

    // 🔹 Si se pasaron IDs de publicaciones (ej: favoritos)
    const fetchByIds = async () => {
      try {
        // Promise.all → pide todas las publicaciones en paralelo
        const resultados = await Promise.all(
          ids.map(async (id) => {
            try {
              const data = await apiFetch(`/publicacion/${id}`);
              // Petición HTTP al backend obteniendo la publicación
              return data;
            } catch {
              // Si falla una, NO rompe todas; devuelve null
              return null;
            }
          })
        );

        // Filtra las que fallaron
        setPubs(resultados.filter((p) => p !== null));
      } catch (error) {
        console.error("Error al cargar favoritos:", error);
        // Manejo de error general del fetch
      }
    };

    if (ids.length > 0) fetchByIds();
    // Si hay IDs, ejecuta la carga desde backend

  }, [ids, publicaciones]);
  // Dependencias → vuelve a correr si cambia la lista de IDs o publicaciones inyectadas


  if (pubs.length === 0) return <p>No hay publicaciones para mostrar.</p>;
  // Mensaje si no existen publicaciones (favoritos vacíos o sin resultados)


  const formatUbicacion = (ubicacion) =>
    ubicacion ? ubicacion.replace(/_/g, " ") : "Sin ubicación";
  // Convierte "Buenos_Aires" → "Buenos Aires"
  // Si no tiene ubicación, devuelve un texto amigable


  return (
    <div className="contenido-p">
      <div className="publicaciones-grid">
        {/* Muestra las publicaciones en formato de grilla */}

        {pubs.map((pub) => {
          // Asegura que haya una imagen; si no hay, usa placeholder
          const imgSrc =
            pub.imagenes && pub.imagenes.length > 0
              ? `${API_URL}/${pub.imagenes[0].replace(/^\/?/, "")}`
              // Corrige doble barra en la URL de la imagen
              : `/imagenes/placeholder.jpg`;


          return (
            <Link
              to={`/publicacion/${pub.idPublicacion}`}
              // Navega a la página /publicacion/:id

              state={{ publicacion: pub }}
              // Pasa la publicación completa al componente destino (opcional pero útil)

              className="post-card"
              key={pub.idPublicacion}
              // Key única para optimización de React
            >

              <div className="post-img">
                <img src={imgSrc} alt={pub.titulo} />
                {/* Imagen principal de la publicación */}
              </div>

              <div className="post-info">
                <h4>{pub.titulo}</h4>
                {/* Título de la publicación */}

                <p className="ubicacion">
                  Ubicación: {formatUbicacion(pub.ubicacion)}
                  {/* Ubicación formateada */}
                </p>

                <p className="solicitante">
                  Nombre: {pub.profesional?.usuario?.nombreCompleto || "Anónimo"}
                  {/* Nombre del profesional que publicó */}
                  {/* Optional chaining para evitar errores si falta información */}
                </p>

              </div>

            </Link>
          );
        })}
      </div>
    </div>
  );
}
