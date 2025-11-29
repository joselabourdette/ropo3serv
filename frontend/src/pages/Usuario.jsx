import { useEffect, useState } from "react"; // Hooks de React para estado y efectos
import { useAuth } from "../context/AuthContext"; // Hook para obtener usuario logueado y token
import { useNavigate } from "react-router-dom"; // Hook para navegar programáticamente
import PublicacionesUsuario from "../components/PublicacionesUsuario"; // Componente que lista publicaciones del usuario
import FavoritosPage from "./FavoritosPage"; // Página de favoritos embebida
import { apiFetch, API_URL } from "../services/api"; // Función para llamadas al backend y URL base
import "../assets/css/usuario.css"; // Estilos específicos de esta página

export default function Usuario() {
  const { usuario, token } = useAuth(); // Usuario logueado y token
  const idUsuario = usuario?.idUsuario; // ID del usuario logueado

  // Estados locales
  const [datosUsuario, setDatosUsuario] = useState(null); // Datos generales del usuario
  const [profesional, setProfesional] = useState(null); // Datos del profesional si aplica
  const [publicaciones, setPublicaciones] = useState([]); // Publicaciones propias (profesional)
  const [profileImage, setProfileImage] = useState("/imagenes/icono-user.png"); // Imagen de perfil por defecto
  const navigate = useNavigate(); // Navegación programática

  // useEffect para cargar datos del usuario y sus publicaciones
  useEffect(() => {
    if (!idUsuario) return; // Espera a tener el ID del usuario

    const fetchUsuario = async () => {
      try {
        const data = await apiFetch(`/usuario/${idUsuario}`); // Trae datos del usuario
        setDatosUsuario(data); // Guarda datos del usuario

        // Si tiene imagen, actualizar imagen de perfil
        if (data.imagenes && data.imagenes.length > 0) {
          setProfileImage(`${API_URL}${data.imagenes[0]}`);
        }

        // Si es profesional, traer datos de profesional
        if (data.rol?.nombreRol === "Profesional") {
          const prof = await apiFetch(`/profesional/usuario/${data.idUsuario}`);
          setProfesional(prof);

          // Traer publicaciones del profesional
          const pubs = await apiFetch(`/publicacion/profesional/${prof.idProfesional}`);
          setPublicaciones(pubs);
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchUsuario(); // Ejecuta la función
  }, [idUsuario]);

  // Mostrar loading mientras se cargan datos
  if (!datosUsuario)
    return <p style={{ textAlign: "center", marginTop: "2rem" }}>Cargando...</p>;

  return (
    <div className="usuario-page">
      <div className="usuario-container">
        {/* 🧍 Perfil general */}
        <div className="perfil-section">
          <div className="perfil-header">
            <img
              src={profileImage} // Imagen de perfil
              alt="Foto de perfil"
              className="perfil-img"
              onError={(e) => (e.target.src = "/imagenes/icono-user.png")} // Fallback si falla imagen
            />
            <div>
              <h2>{datosUsuario.nombreCompleto}</h2>
              <p>Nombre de Usuario: {datosUsuario.nombreDeUsuario}</p>
              <p><strong>E-mail: {datosUsuario.email}</strong></p>
              <p>Rol: {datosUsuario.rol.nombreRol}</p>
              <button
                className="btn-editar"
                onClick={() => navigate("/configuracion-de-usuario")} // Navega a edición de usuario
              >
                Actualiza tus datos
              </button>
            </div>
          </div>

          {/* Panel derecho solo si es profesional */}
          {profesional && (
            <div className="perfil-profesional">
              <h3>Datos del profesional</h3>
              <p><strong>Matrícula:</strong> {profesional.matricula}</p>
              <p><strong>Descripción:</strong> {profesional.descripcion}</p>
              <p><strong>Calificación promedio:</strong> {profesional.calificacionPromedio} ⭐</p>
              <p><strong>Cantidad de calificaciones:</strong> {profesional.cantidadCalificaciones}</p>

              {/* Lista de profesiones */}
              {profesional.profesiones && profesional.profesiones.length > 0 ? (
                <div className="lista-profesiones">
                  <strong>Profesiones:</strong>
                  <ul>
                    {profesional.profesiones.map((p) => (
                      <li key={p.idProfesion}>{p.profesion?.nombre}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p>No tiene profesiones asignadas.</p>
              )}

              {/* Botón para crear o editar publicaciones */}
              <button
                className="btn-editar"
                onClick={() => navigate("/crear-publicacion")}
              >
                Crear / Editar publicación
              </button>
            </div>
          )}
        </div>

        {/* Sección de favoritos */}
        <div className="favoritos-section">
          <h3>Publicaciones favoritas</h3>
          <FavoritosPage /> {/* Componente embebido que lista favoritos */}
        </div>

        {/* Publicaciones propias (solo profesional) */}
        {profesional && (
          <div className="publicaciones-section">
            <h3>Mis publicaciones</h3>
            {publicaciones.length > 0 ? (
              <PublicacionesUsuario publicaciones={publicaciones} />
            ) : (
              <p>No tenés publicaciones activas.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
