import { useAuth } from "../context/AuthContext"; 
// Hook para acceder al usuario logueado

import { useState, useEffect } from "react"; 
// Hooks de React: useState para estado y useEffect para efectos secundarios

import { useNavigate } from "react-router-dom"; 
// Hook para redirecciones programáticas

import SidebarCrearPub from "../components/SidebarCrearPub"; 
// Sidebar con formulario y opciones de creación/edición de publicaciones

import ToastContainer from "../components/ToastContainer"; 
// Contenedor para mostrar notificaciones (toasts)

import ConfirmModal from "../components/ConfirmModal"; 
// Modal de confirmación para eliminar publicaciones

import { apiFetch, API_URL } from "../services/api"; 
// Función para hacer fetch a API y la URL base del backend

export default function CrearPub() {
  const { usuario } = useAuth(); 
  // Usuario logueado
  const usuarioId = usuario?.idUsuario; 
  // ID del usuario logueado

  const [modo, setModo] = useState("menu"); 
  // Controla la vista actual: menu, crear o tus publicaciones

  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(null); 
  // Categoría que el usuario elige al crear publicación

  const [profesional, setProfesional] = useState(null); 
  // Datos del profesional logueado

  const [publicaciones, setPublicaciones] = useState([]); 
  // Lista de publicaciones del profesional

  const [titulo, setTitulo] = useState(""); 
  // Título de la publicación
  const [descripcion, setDescripcion] = useState(""); 
  // Descripción de la publicación
  const [ubicacion, setUbicacion] = useState(""); 
  // Ubicación seleccionada
  const [fotos, setFotos] = useState([]); 
  // Arreglo de fotos (archivos o URLs)

  const [editandoId, setEditandoId] = useState(null); 
  // ID de publicación que se está editando
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768); 
  // Detecta si la pantalla es mobile
  const [confirmData, setConfirmData] = useState(null); 
  // Datos para modal de confirmación de eliminación

  const navigate = useNavigate(); 
  // Para navegar entre rutas

  const mapaUbicaciones = {
    Partido_De_Olavarria: "/imagenes/crearpub/mapa-partido.jpg",
    Olavarría: "/imagenes/crearpub/mapa-olavarria.jpg",
    Sierras_Bayas: "/imagenes/crearpub/mapa-sierrasbayas.jpg",
    Villa_Alfredo_Fortabat: "/imagenes/crearpub/mapa-villaalfredofortabat.jpg",
    Hinojo: "/imagenes/crearpub/mapa-hinojo.jpg",
    Colonia_Hinojo: "/imagenes/crearpub/mapa-coloniahinojo.jpg",
    Sierra_Chica: "/imagenes/crearpub/mapa-sierrachica.jpg",
  }; 
  // Mapeo de ubicación -> imagen de mapa

  const formatUbicacion = (u = "") => u.replace(/_/g, " ").toUpperCase(); 
  // Convierte nombres de ubicación a texto legible

  /* ================================
          CARGA DE DATOS
     ================================= */
  useEffect(() => {
    if (!usuarioId) return; 
    // Espera a tener ID de usuario

    async function cargarDatos() {
      try {
        const user = await apiFetch(`/usuario/${usuarioId}`); 
        // Traer datos del usuario

        if (user.rol.idRol !== 3) { 
          // Solo profesionales (rol 3) pueden publicar
          showToast("❌ Solo los profesionales pueden crear publicaciones", "error");
          navigate("/trabajos");
          return;
        }

        const prof = await apiFetch(`/profesional/usuario/${user.idUsuario}`); 
        // Traer datos del profesional
        setProfesional(prof); 

        const pubs = await apiFetch(`/publicacion/profesional/${prof.idProfesional}`); 
        // Traer publicaciones existentes del profesional
        setPublicaciones(pubs); 

      } catch (err) {
        console.error("Error cargando datos:", err); 
        // Manejo de errores
      }
    }

    cargarDatos();
  }, [usuarioId]);

  // Detecta cambios de tamaño de pantalla
  useEffect(() => {
    const resize = () => setIsMobile(window.innerWidth <= 768); 
    window.addEventListener("resize", resize); 
    return () => window.removeEventListener("resize", resize); 
  }, []);

  /* ================================
           MANEJO DE FOTOS
     ================================= */
  function handleFileChange(e) {
    const files = Array.from(e.target.files).slice(0, 10 - fotos.length); 
    // Limita máximo 10 fotos
    setFotos(prev => [...prev, ...files]); 
    // Agrega nuevas fotos al estado
  }

  const removeFoto = (i) =>
    setFotos(prev => prev.filter((_, index) => index !== i)); 
  // Elimina foto por índice

  /* ================================
       CREAR O EDITAR PUBLICACIÓN
     ================================= */
  async function publicar(e) {
    e.preventDefault();
    window.scrollTo(0, 50);

    if (!titulo.trim() || !descripcion.trim() || !ubicacion) { 
      showToast("❌ Todos los campos son obligatorios", "error"); 
      return;
    }

    try {
      const formData = new FormData();
      formData.append("titulo", titulo);
      formData.append("ubicacion", ubicacion);
      formData.append("descripcion", descripcion);
      formData.append("estado", "activa");
      formData.append("idProfesional", profesional.idProfesional);

      const nuevas = fotos.filter(f => f instanceof File); 
      // Archivos nuevos
      const existentes = fotos.filter(f => typeof f === "string"); 
      // URLs existentes

      nuevas.forEach(f => formData.append("imagenes", f)); 
      formData.append("imagenesExistentes", JSON.stringify(existentes));

      const endpoint = editandoId ? `/publicacion/${editandoId}` : `/publicacion`; 
      const method = editandoId ? "PATCH" : "POST"; 

      await apiFetch(endpoint, { method, body: formData }); 
      // Crear o actualizar publicación

      showToast(editandoId ? "✅ Publicación actualizada" : "✅ Publicación creada");

      resetFormulario();

      const pubs = await apiFetch(`/publicacion/profesional/${profesional.idProfesional}`);
      setPublicaciones(pubs); 
      // Actualiza la lista
    } catch (err) {
      console.error("Error publicar:", err);
      showToast("❌ No se pudo publicar");
    }
  }

  function resetFormulario() {
    setModo("menu");
    setCategoriaSeleccionada(null);
    setTitulo("");
    setDescripcion("");
    setUbicacion("");
    setFotos([]);
    setEditandoId(null);
    // Reinicia todos los campos
  }

  /* ================================
              EDITAR
     ================================= */
  function editarPublicacion(pub) {
    window.scrollTo(0, 50);
    setModo("crear"); 
    setEditandoId(pub.idPublicacion);

    setCategoriaSeleccionada(pub.categoria || pub.tipo ||
      (pub.titulo.includes("form") ? "Formación" :
      pub.titulo.includes("bien") ? "Bienestar" :
      "Trabajo")); 
    setTitulo(pub.titulo);
    setDescripcion(pub.descripcion);
    setUbicacion(pub.ubicacion);
    setFotos(pub.imagenes || []);
    // Carga los datos de la publicación para editar
  }

  /* ================================
            ELIMINAR
     ================================= */
  function eliminarPublicacion(id) {
    setConfirmData({
      id,
      message: "¿Estás seguro de que quieres eliminar esta publicación?",
    });
    // Muestra modal de confirmación
  }

  async function handleConfirmDelete() {
    const id = confirmData.id;

    try {
      await apiFetch(`/publicacion/${id}`, { method: "DELETE" }); 
      // Elimina del backend

      setPublicaciones(prev => prev.filter(pub => pub.idPublicacion !== id)); 
      // Elimina de la lista en frontend

      showToast("Publicación eliminada ✅");
    } catch (err) {
      console.error("Error eliminando publicación:", err);
      showToast("❌ No se pudo eliminar");
    }

    setConfirmData(null); 
    // Cierra modal
  }

  const handleCancelDelete = () => setConfirmData(null); 
  // Cancelar eliminación

  /* ================================
               RENDER
     ================================= */
  return (
    <div className="contenedor-sitio">
      <ToastContainer /> 
      {/* Contenedor de notificaciones */}

      {confirmData && (
        <ConfirmModal
          message={confirmData.message} 
          onConfirm={handleConfirmDelete} 
          onCancel={handleCancelDelete} 
        />
      )}

      <SidebarCrearPub
        modo={modo}
        setModo={setModo}
        usuario={usuario}
        profesional={profesional}
        publicaciones={publicaciones}
        categoriaSeleccionada={categoriaSeleccionada}
        setCategoriaSeleccionada={setCategoriaSeleccionada}
        titulo={titulo}
        setTitulo={setTitulo}
        descripcion={descripcion}
        setDescripcion={setDescripcion}
        ubicacion={ubicacion}
        setUbicacion={setUbicacion}
        fotos={fotos}
        setFotos={setFotos}
        handleFileChange={handleFileChange}
        removeFoto={removeFoto}
        publicar={publicar}
        editandoId={editandoId}
        setEditandoId={setEditandoId}
        editarPublicacion={editarPublicacion}
        eliminarPublicacion={eliminarPublicacion}
        isMobile={isMobile}
      /> 
      {/* Sidebar con formulario y acciones */}

      {/* Contenido principal */}
      <div className="contenido-principal">
        {/* GRID DE CATEGORÍAS */}
        {modo === "menu" && !categoriaSeleccionada && (
          <section id="sectioncateg" className="publicaciones">
            <div className="publicaciones-grid">
              <div className="section-title">
                <h4>Elegí el tipo de publicación:</h4>
              </div>
              {/* Cada categoría tiene imagen, título y descripción */}
              <div className="post-card">
                <div className="categoria-card desktop-only" data-tipo="Trabajo" onClick={() => { setCategoriaSeleccionada("Trabajo"); setModo("crear"); }}>
                  <div className="post-img">
                    <img src="/imagenes/crearpub/trabajo.jpg" alt="Imagen de trabajos" />
                  </div>
                  <div className="post-info">
                    <h5 className="post-title">Trabajo</h5>
                    <p className="post-location">Crea una publicación para ofrecer tus servicios como profesional.</p>
                  </div>
                </div>
              </div>

              {/* Similar para Formación y Bienestar */}
              {/* ... */}
            </div>
          </section>
        )}

        {/* VISTA PREVIA */}
        {modo === "crear" && categoriaSeleccionada && (
          <div id="publicacion-wrapper">
            <div>
              <h3>Vista previa de tu publicación</h3>
              <div className="card-publicacion">
                <div className="imagen-principal" id="vp-fotos">
                  <img
                    src={fotos[0] ? (fotos[0] instanceof File ? URL.createObjectURL(fotos[0]) : fotos[0]?.startsWith("/uploads") ? `${API_URL}${fotos[0]}` : fotos[0]) : "/imagenes/crearpub/placeholder.jpg"}
                    alt="Imagen principal"
                  />
                </div>
                <div id="vista-previa">
                  <h2>{titulo || categoriaSeleccionada}</h2>
                  <h4>{usuario?.nombre}</h4>
                  <p>{descripcion || "La descripción aparecerá aquí."}</p>
                  <div id="vp-mapa" className="mapa-previa">
                    <img src={ubicacion && mapaUbicaciones[ubicacion] ? mapaUbicaciones[ubicacion] : "/imagenes/crearpub/mapa.JPG"} alt={`Mapa de ${ubicacion || "cobertura"}`} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TUS PUBLICACIONES */}
        {modo === "tus" && !isMobile && (
          <div id="grid-publicaciones" className="publicaciones-grid">
            {publicaciones.length === 0 ? (
              <p>No hay publicaciones todavía</p>
            ) : (
              publicaciones.map((pub) => (
                <div key={pub.idPublicacion} className="post-card">
                  <div className="post-img">
                    <img
                      src={pub.imagenes?.[0] ? (typeof pub.imagenes[0] === "string" ? (pub.imagenes[0].startsWith("/uploads") ? `${API_URL}${pub.imagenes[0]}` : pub.imagenes[0]) : pub.imagenes[0].url) : "/imagenes/crearpub/placeholder.jpg"}
                      alt={pub.titulo}
                    />
                  </div>
                  <div className="post-info">
                    <h4>{pub.titulo}</h4>
                    <p className="ubicacion">Ubicación: {formatUbicacion(pub.ubicacion)}</p>
                    <p className="solicitante">Nombre: {pub.profesional?.usuario?.nombreCompleto}</p>
                    <button className="buttonEditar" type="button" onClick={() => editarPublicacion(pub)}>✏️</button>
                    <button className="buttonEditar" type="button" onClick={() => eliminarPublicacion(pub.idPublicacion)}>🗑️</button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

      </div>
    </div>
  );
}
