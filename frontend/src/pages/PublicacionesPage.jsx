import { useAuth } from "../context/AuthContext"; // Importa el hook de contexto de autenticación para obtener usuario
import { useState, useEffect } from "react"; // Importa hooks de React para estado y efectos
import CategoriaSidebar from "../components/CategoriaSidebar"; // Sidebar para mostrar categorías y búsqueda
import { Link } from "react-router-dom"; // Link para navegación interna
import { apiFetch, API_URL } from "../services/api"; // Funciones para hacer peticiones HTTP y URL base del backend

export default function PublicacionesPage({ categorias = {} }) {
  const { usuario } = useAuth(); // Obtiene el usuario logueado desde el contexto
  const [publicaciones, setPublicaciones] = useState([]); // Estado que almacena publicaciones a mostrar
  const [searchTerm, setSearchTerm] = useState(""); // Estado que almacena el término de búsqueda ingresado
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(null); // Estado para la categoría seleccionada
  const [modoCategorias, setModoCategorias] = useState(true); // Controla si se muestran las categorías (sidebar) en mobile
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768); // Detecta si se está en pantalla pequeña

  // Función para formatear la ubicación mostrando espacios y mayúsculas
  const formatUbicacion = (ubicacion = "") => {
    return ubicacion.replace(/_/g, " ").toUpperCase();
  };

  // Detecta cambios de tamaño de pantalla y actualiza isMobile
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Buscar publicaciones cuando cambia searchTerm
  useEffect(() => {
    if (searchTerm.trim() === "") return; // No hacer nada si el input está vacío

    const controller = new AbortController(); // Control para cancelar fetch si cambia la búsqueda rápidamente

    setCategoriaSeleccionada(null); // Reinicia categoría seleccionada al buscar

    apiFetch(
      `/publicacion/buscar?titulo=${encodeURIComponent(searchTerm)}`, // Llama al endpoint de búsqueda
      { signal: controller.signal } // Permite abortar la petición si es necesario
    )
      .then((data) => {
        setPublicaciones(data); // Actualiza estado con los resultados
        if (isMobile) setModoCategorias(false); // En mobile, oculta sidebar de categorías al mostrar resultados
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.error(err); // Ignora errores de abort
      });

    return () => controller.abort(); // Limpia el fetch anterior si cambia la búsqueda
  }, [searchTerm, isMobile]);

  // Maneja click en una categoría
  const handleCategoriaClick = (categoria) => {
    setCategoriaSeleccionada(categoria); // Marca categoría como seleccionada

    if (isMobile) setModoCategorias(false); // Oculta categorías en mobile al seleccionar

    const variantes = categorias[categoria] || [categoria]; // Obtiene variantes de la categoría
    const query = variantes.join(" "); // Une variantes para la búsqueda

    apiFetch(
      `/publicacion/buscar?titulo=${encodeURIComponent(query)}` // Busca publicaciones por categoría
    )
      .then((data) => setPublicaciones(data)) // Actualiza estado con resultados
      .catch((err) => console.error(err));
  };

  // Permite volver a mostrar categorías en mobile
  const handleVolverCategorias = () => {
    setModoCategorias(true); // Muestra sidebar de categorías
    setCategoriaSeleccionada(null); // Limpia categoría seleccionada
    setSearchTerm(""); // Limpia input de búsqueda
    setPublicaciones([]); // Limpia resultados
  };

  return (
    <div className="contenedor-sitio">
      {/* Sidebar con categorías y búsqueda */}
      <CategoriaSidebar
        categorias={Object.keys(categorias)} // Pasa la lista de categorías
        onSearch={setSearchTerm} // Callback para input de búsqueda
        onCategoriaClick={handleCategoriaClick} // Callback al seleccionar categoría
        publicaciones={publicaciones} // Publicaciones actuales
        categoriaSeleccionada={categoriaSeleccionada} // Categoría seleccionada
        modoCategorias={modoCategorias} // Control de visibilidad sidebar en mobile
        onVolverCategorias={handleVolverCategorias} // Función para volver a categorías
        isMobile={isMobile} // Indica si es mobile
      />

      {/* Contenido principal solo en desktop */}
      {!isMobile && (
        <div className="contenido-principal">
          {publicaciones.length === 0 ? (
            <p>No hay publicaciones</p> // Mensaje si no hay resultados
          ) : (
            <div className="publicaciones-grid">
              {publicaciones.map((pub) => {
                const imgSrc =
                  pub.imagenes && pub.imagenes.length > 0
                    ? `${API_URL}/${pub.imagenes[0].replace(/^\/?/, "")}` // Imagen principal desde backend
                    : `/imagenes/placeholder.jpg`; // Imagen placeholder si no hay imágenes

                return (
                  <Link
                    to={`/publicacion/${pub.idPublicacion}`} // Link hacia la página de la publicación
                    state={{ publicacion: pub }} // Pasa la publicación por estado
                    className="post-card"
                    key={pub.idPublicacion}
                  >
                    <div className="post-img">
                      <img src={imgSrc} alt={pub.titulo} /> {/* Muestra imagen */}
                    </div>
                    <div className="post-info">
                      <h4>{pub.titulo}</h4> {/* Muestra título */}
                      <p className="ubicacion">
                        Ubicación: {formatUbicacion(pub.ubicacion)} {/* Muestra ubicación formateada */}
                      </p>
                      <p className="solicitante">
                        Nombre: {pub.profesional?.usuario?.nombreCompleto} {/* Nombre del profesional */}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
