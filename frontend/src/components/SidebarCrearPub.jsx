import { useState, useEffect } from "react"; // Hooks para manejar estado y efectos
import { Link } from "react-router-dom"; // Link para navegación interna
import { apiFetch, API_URL } from "../services/api"; // Función de API + URL base

export default function SidebarCrearPub({ // Componente Sidebar para crear/editar publicaciones
  modo, // Define qué vista mostrar: menu / crear / editar / tus
  setModo, // Cambia el modo actual
  usuario, // Datos del usuario logueado
  categoriaSeleccionada, // Categoría elegida por el usuario
  titulo, // Título de la publicación
  setTitulo, // Actualiza el título
  descripcion, // Descripción de la publicación
  setDescripcion, // Actualiza la descripción
  ubicacion, // Zona elegida
  setUbicacion, // Actualiza la zona
  fotos, // Arreglo de fotos cargadas
  setFotos, // Actualiza las fotos
  handleFileChange, // Maneja subida de imágenes
  removeFoto, // Elimina una imagen
  publicar, // Función para crear/editar la publicación
  setCategoriaSeleccionada, // Cambia categoría
  editandoId, // Si existe → se está editando una publicación
  setEditandoId, // Modifica el ID en edición
  editarPublicacion, // Función para preparar edición
  eliminarPublicacion, // Función para borrar
  isMobile, // Indica si es vista móvil
  publicaciones, // Lista de publicaciones del usuario
}) {
  // Toggles para que en sidebar se desplieguen los menues
  const [showCategorias, setShowCategorias] = useState(false); // Alterna menú de categorías (mobile)
  const [showTus, setShowTus] = useState(false); // Alterna menú "Tus publicaciones" (mobile)

  const categorias = ["Trabajo", "Formación", "Bienestar"]; // Categorías disponibles

  function cancelar() { // Resetea el formulario de publicación
    window.scrollTo(0, 50); // Sube un poco la vista
    setTitulo(""); // Limpia el título
    setDescripcion(""); // Limpia la descripción
    setUbicacion(""); // Limpia la ubicación
    setFotos([]); // Limpia fotos
    setEditandoId(null); // Quita el modo edición
    setCategoriaSeleccionada(null); // Quita categoría
    setModo("menu"); // Vuelve al menú
  } 

  return (
    <aside className="barra-lateral-izquierda"> {/* Contenedor del sidebar */}
      <div className="sidebar-header"> {/* Cabecera del sidebar */}
        <h3>Menú publicaciones</h3>
      </div>

      {/* Menú principal (desktop y cuando toca volver desde "tus") */}
      {(modo === "menu" || (!isMobile && modo === "tus")) &&  ( // Muestra menú principal
        <div className="sidebar-content">
          <ul>
            <li href="#" onClick={(e) => {e.preventDefault(); // Evita recargar
                  if (isMobile) { // Si es mobile → abre categorías
                    setShowCategorias(!showCategorias); // Alterna categorías
                     if (!showCategorias) setShowTus(false); // Oculta "tus"
                  } else {
                    setModo("menu"); // Desktop mantiene vista
                    setCategoriaSeleccionada(null); // Limpia categoría
                  }
                }}
              >
                Crear publicación
              </li>
            <li
        onClick={(e) => {
          e.preventDefault(); // Evita refresh
          if (isMobile) { // Mobile → mostrar "tus publicaciones" en sidebar
            setShowTus(!showTus); // Alterna panel
             if (!showTus) setShowCategorias(false); // Oculta categorías
          } else {
            setModo("tus"); // Desktop → muestra lista en el main
          }
        }}
      >
        Tus publicaciones
      </li>
            <li> <Link to="/trabajos">Volver a tu perfil</Link> </li> {/* Link al perfil */}
          </ul>
        </div>
      )}

  {/* Categorías (solo mobile, debajo del menú) */}
      {isMobile && showCategorias && ( // Muestra categorías en mobile
        <div id="menu-categorias" className="sidebar-content">
          <h3>Categorías</h3>
          <ul>
          {categorias.map((cat) => ( // Renderiza categorías
            <li
              key={cat}
              onClick={() => {
                setModo("crear"); // Cambia a modo crear
                setCategoriaSeleccionada(cat); // Selecciona categoría
                setShowCategorias(false); // Cierra menú
              }}
            >
              {cat}
            </li>
          ))}
            </ul>
        </div>
      )}

       {/* Tus publicaciones (solo mobile) */}
      {isMobile && showTus && !editandoId && ( // Lista tus publicaciones en mobile
        <div id="sidebar-publicaciones">
          <h3>Tus publicaciones</h3>
          {publicaciones.length === 0 ? ( // Si no hay publicaciones
            <p>No hay publicaciones todavía</p>
          ) : (
            publicaciones.map((pub) => ( // Renderiza publicaciones del usuario
              <div key={pub.idPublicacion} className="card">
                <img
                      src={pub.imagenes?.[0] // Primera imagen
                ? (typeof pub.imagenes[0] === "string"
                    ? (pub.imagenes[0].startsWith("/uploads") // Imagen local
                        ? `${API_URL}${pub.imagenes[0]}` // Prefija API_URL
                        : pub.imagenes[0]) // Si es URL completa
                    : pub.imagenes[0].url) // Si viene como objeto
                : "/crearpub/placeholder.jpg"} // Placeholder
                      alt={pub.titulo}
                    />
                <h4>{pub.titulo}</h4>
                <p className="solicitante">
                  Nombre: {pub.profesional?.usuario?.nombreCompleto}
                </p>
                <button className="buttonEditar" type="button" onClick={() => editarPublicacion(pub)}>
                  ✏️ {/* Botón editar */}
                </button>
                <button className="buttonEditar" type="button" onClick={() => eliminarPublicacion(pub.idPublicacion)}               >
                  🗑️ {/* Botón eliminar */}
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Formulario */}
      {(modo === "crear" || modo === "editar") && categoriaSeleccionada && ( // Si está creando o editando
        <div id="formulario-publicacion">
          <h3>{editandoId ? "Editar publicación" : "Nueva publicación"}</h3> {/* Título según modo */}

          <p>
            <strong>Usuario:</strong>{" "}
            <span id="nombre-profesional">
              {usuario?.nombreCompleto || "Cargando..."} {/* Muestra el nombre del profesional */}
            </span>
          </p>

          <form className="trabajos-form" onSubmit={publicar}> {/* Formulario de crear/editar */}
            <label>Título</label>
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)} // Actualiza título
              placeholder="Escribe un título..."
            />

            <label>Descripción</label>
            <textarea
              rows="4"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)} // Actualiza descripción
              placeholder="Escribe la descripción..."
            ></textarea>

            <label htmlFor="ubicacion">Ubicación</label>
            <select
              className="select-stilo"
              id="ubicacion"
              value={ubicacion}
              onChange={(e) => setUbicacion(e.target.value)} // Actualiza ubicación
              required
            >
              <option value="">-- Selecciona la zona de tu servicio --</option>
              <option value="Partido_De_Olavarria">Olavarría y la zona</option>
              <option value="Olavarría">Ciudad de Olavarría</option>
              <option value="Sierras_Bayas">Sierras Bayas</option>
              <option value="Villa_Alfredo_Fortabat">Villa Alfredo Fortabat</option>
              <option value="Hinojo">Hinojo</option>
              <option value="Colonia_Hinojo">Colonia Hinojo</option>
              <option value="Sierra_Chica">Sierra Chica</option>
            </select>

            <div className="upload-container"> {/* Contenedor de imágenes */}
              <div className="upload-header">
                Fotos <span>{fotos.length}/10</span> - Máx 10 fotos {/* Contador */}
              </div>

              <div id="preview" className="preview"> {/* Vista previa imágenes */}
                {fotos.map((foto, index) => (
                  <div key={index} className="thumb">
                    <img
                      src={
                        foto instanceof File // Si es archivo nuevo
                          ? URL.createObjectURL(foto) // Se genera URL temporal
                          : foto.startsWith("/uploads") ? `${API_URL}${foto}` // Imagen desde backend
                          : foto // Imagen remota
                      }
                      alt={`foto-${index}`}
                    />
                    <button type="button" onClick={() => removeFoto(index)}>
                      × {/* Botón quitar foto */}
                    </button>
                  </div>
                ))}

                {fotos.length < 10 && ( // Permite agregar más fotos
                  <label className="add-photo">
                    <span>＋</span>
                    <p>Agregar foto</p>
                    <input
                      type="file"
                      hidden
                      multiple
                      accept="image/*"
                      onChange={handleFileChange} // Maneja archivos subidos
                      className="oculto"
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="form-buttons"> {/* Botones publicar / cancelar */}
              <button type="submit" id="publicar-btn">
                {editandoId ? "Guardar cambios" : "Publicar"} {/* Cambia texto */}
              </button>
              <button type="button" id="cancelar-btn" onClick={cancelar}>
                Cancelar {/* Cancela publicación */}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tus publicaciones (mobile en sidebar, desktop en main) */}
     {modo === "tus" && isMobile && ( // Solo mobile, modo "tus"
  <div id="sidebar-publicaciones">
    <h3>Tus publicaciones</h3>
    {publicaciones.length === 0 ? (
      <p>No hay publicaciones todavía</p> // Sin publicaciones
    ) : (
      publicaciones.map((pub) => ( // Renderiza lista
        <div key={pub.idPublicacion} className="card">
          <img
            src={pub.imagenes?.[0] ? pub.imagenes[0] : "../src/assets/crearpub/placeholder.jpg"} // Imagen principal
            alt={pub.titulo}
          />
          <h4>{pub.titulo}</h4>
          <p className="solicitante">Nombre: {pub.profesional?.usuario?.nombreCompleto}</p>
          <button className="buttonEditar" type="button" onClick={() => editarPublicacion(pub)}>
            ✏️ {/* Editar */}
          </button>
          <button className="buttonEditar" type="button" onClick={() => eliminarPublicacion(pub.idPublicacion)}>
            🗑️ {/* Eliminar */}
          </button>
        </div>
      ))
    )}
  </div>
  )
}
    </aside>
  );
}
