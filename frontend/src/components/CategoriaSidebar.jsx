import { apiFetch, API_URL } from "../services/api"; // Importa la función apiFetch y la URL base de la API

export default function CategoriaSidebar({ // Componente funcional que recibe varias props
  categorias = [], // Lista de categorías
  onSearch, // Función que se ejecuta al escribir en el input de búsqueda
  onCategoriaClick, // Función al hacer click sobre una categoría
  publicaciones = [], // Lista de publicaciones a mostrar
  categoriaSeleccionada, // Categoría actualmente seleccionada
  modoCategorias, // Booleano que indica si se muestran las categorías (mobile)
  onVolverCategorias, // Función para volver a mostrar categorías en mobile
  isMobile, // Booleano que indica si se está en vista móvil
}) {
  return (
    <aside className="barra-lateral-izquierda"> {/* Contenedor lateral del sidebar */}
      {/* Input de búsqueda */}
      <div className="search-box"> {/* Caja para búsqueda */}
        <input
          type="text"
          placeholder="Buscar..."
          onChange={(e) => onSearch(e.target.value)} // Ejecuta la función onSearch con el valor escrito
        />
      </div>

      {isMobile ? ( // Si es vista mobile
        // Mobile
        modoCategorias ? ( // Si estamos en modo de mostrar categorías
          <ul className="sidebar-content">
            {categorias.map((cat) => ( // Mapeamos todas las categorías
              <li key={cat} onClick={() => onCategoriaClick(cat)}> {/* Al hacer click se ejecuta onCategoriaClick */}
                {cat} {/* Muestra el nombre de la categoría */}
              </li>
            ))}
          </ul>
        ) : ( // Si no estamos en modo categorías (mobile): mostramos publicaciones
          <div className="publicaciones-mobile">
            <div className="toolbar-mobile"> {/* Barra superior en mobile */}
              <span>
                {categoriaSeleccionada || "Resultados de búsqueda"} {/* Muestra la categoría seleccionada o texto por defecto */}
              </span>
              <button className="btn-accion" onClick={onVolverCategorias}>+ Categorías</button> {/* Botón para volver a mostrar categorías */}
            </div>

            <div className="publicaciones-grid"> {/* Contenedor de publicaciones en cuadrícula */}
              {publicaciones.length === 0 ? ( // Si no hay publicaciones
                <p>No hay publicaciones</p>
              ) : ( // Si hay publicaciones
                publicaciones.map((pub) => { // Mapeamos las publicaciones
                  const imgSrc =
                    pub.imagenes && pub.imagenes.length > 0
                      ? `${API_URL}/${pub.imagenes[0].replace(/^\/?/, "")}` // Imagen principal si existe
                      : `/imagenes/placeholder.jpg`; // Imagen por defecto si no hay

                  return (
                    <div className="post-card" key={pub.idPublicacion} > {/* Card de cada publicación */}
                      <div className="post-img">
                        <a href={`/publicacion/${pub.idPublicacion}`} state={{ publicacion: pub }}> {/* Link a la publicación */}
                          <img src={imgSrc} alt={pub.titulo} /> {/* Imagen de la publicación */}
                        </a>
                      </div>
                      <div className="post-info"> {/* Información de la publicación */}
                        <h5>{pub.titulo}</h5> {/* Título */}
                        <p className="ubicacion">📍 {pub.ubicacion}</p> {/* Ubicación */}
                        <p className="solicitante">
                          👤 {pub.profesional?.usuario?.nombreCompleto} {/* Nombre del profesional */}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )
      ) : ( // Desktop: lista fija de categorías
        <ul className="sidebar-content">
          {categorias.map((cat) => (
            <li key={cat} onClick={() => onCategoriaClick(cat)}> {/* Click ejecuta onCategoriaClick */}
              {cat} {/* Nombre de la categoría */}
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
