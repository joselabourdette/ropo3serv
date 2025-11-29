import { useAuth } from "../context/AuthContext"; // Hook para obtener info del usuario logueado y token
import { useLocation, useParams } from "react-router-dom"; // Hooks de React Router para params y estado de la ruta
import { useState, useEffect } from "react"; // Hooks de React para estado y efectos
import ToastContainer from "../components/ToastContainer"; // Componente para mostrar toasts/mensajes
import CarruselImagenes from "../components/CarruselImagenes"; // Carrusel de imágenes de la publicación
import Calificacion from "../components/Calificacion"; // Componente para calificación con estrellas
import ChatModal from "../components/ChatModal"; // Modal de chat con el prestador
import DenunciaModal from "../components/DenunciaModal"; // Modal para denunciar la publicación
import { apiFetch, API_URL } from "../services/api"; // Función para llamadas al backend y URL base

export default function PublicacionPage() {
  const { usuario, token } = useAuth(); // Usuario logueado y token
  const usuarioId = usuario?.idUsuario; // ID del usuario logueado
  const { id } = useParams(); // ID de la publicación desde la URL

  const location = useLocation(); // Estado de navegación
  const publicacionState = location.state?.publicacion; // Si viene desde un link con estado

  // Estados de UI y datos
  const [mostrarChat, setMostrarChat] = useState(false); // Controla mostrar modal chat
  const [mostrarDenuncia, setMostrarDenuncia] = useState(false); // Controla mostrar modal denuncia
  const [copiado, setCopiado] = useState(false); // Indica si se copió el link
  const [publicacion, setPublicacion] = useState(publicacionState || null); // Datos de la publicación
  const [loading, setLoading] = useState(!publicacionState); // Loading si no tenemos data
  const [favorito, setFavorito] = useState(false); // Indica si está en favoritos
  const [mapaGrande, setMapaGrande] = useState(false); // Control para mostrar mapa grande
  const [mensajeTexto, setMensajeTexto] = useState(""); // Texto del mensaje a enviar
  const [promedioCalificacion, setPromedioCalificacion] = useState(
    Number(publicacion?.profesional?.calificacionPromedio) || 0
  ); // Promedio de calificación

  // Este useEffect para cargar FontAwesome (íconos estrellas).
  // podriamos hacerlo una sola vez en index.html y aprovechaerr en otros componentes / paginas. En <head>:
  // <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" />
  // y de esa forma no tener que cargarlo en este ni en cada componente que use iconos. 
 // Cargar FontAwesome (íconos) dinámicamente
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css";
    document.head.appendChild(link);

    return () => {
      document.head.removeChild(link);
    };
  }, []);

  // Función para calificar la publicación
  const handleClick = async (n) => {
    try {
      const data = await apiFetch(`/publicacion/${publicacion.idPublicacion}/calificar`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ puntuacion: n }),
      });
      setPromedioCalificacion(Number(data.calificacionPromedio)); // Actualiza promedio
    } catch (err) {
      console.error(err);
    }
  };

  // Verifica si la publicación está en favoritos
  useEffect(() => {
    if (usuario === null) return; // Espera a que cargue usuario
    if (!usuarioId || !token) return; // Si no hay datos, no hace nada

    const checkFavorito = async () => {
      try {
        const data = await apiFetch(`/usuario/${usuarioId}/favoritos`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        // Normaliza IDs
        const idsFavoritos = data.map(fav => fav.idPublicacion ?? fav.id ?? fav);
        setFavorito(idsFavoritos.includes(Number(id))); // Actualiza estado favorito
      } catch (err) {
        console.error("Error obteniendo favoritos", err);
        setFavorito(false);
      }
    };

    checkFavorito();
  }, [id, usuarioId, usuario?.token]);

  // Función para alternar favorito
  const toggleFavorito = async () => {
    try {
      if (!favorito) {
        const res = await apiFetch(`/usuario/${usuarioId}/favoritos`, {
          method: "POST",
          headers: { 
            "Content-Type": "application/json", 
            Authorization: `Bearer ${usuario.token}`,
          },
          body: JSON.stringify({ idPublicacion: Number(id) }),
        });
        if (res.error) throw new Error(res.message || "Error desconocido");
        setFavorito(true);
        showToast("❤️ Publicación guardada en favoritos");
      } else {
        const res = await apiFetch(`/usuario/${usuarioId}/favoritos`, {
          method: "DELETE",
          headers: { 
            "Content-Type": "application/json",
            Authorization: `Bearer ${usuario.token}`,
          },
          body: JSON.stringify({ idPublicacion: Number(id) }),
        });
        if (res.error) throw new Error(res.message || "Error desconocido");
        setFavorito(false);
        showToast("💔 Publicación quitada de favoritos");
      }
    } catch (err) {
      console.error("Error de favoritos:", err);
      showToast("❌ " + err.message);
    }
  };

  // Función para copiar link
  const handleCompartir = () => {
    const url = `${window.location.origin}/publicacion/${id}`;
    navigator.clipboard.writeText(url)
      .then(() => {
        setCopiado(true);
        showToast("✅ Link de la publicación copiado");
      })
      .catch((err) => {
        console.error("Error al copiar:", err);
        showToast("❌ No se pudo copiar el link");
      });
  };

  // Traer publicación desde backend si no viene en state
  useEffect(() => {
    if (!publicacionState) {
      fetch(`http://localhost:3000/publicacion/${id}`)
        .then(res => {
          if (!res.ok) throw new Error("No se encontró la publicación");
          return res.json();
        })
        .then(data => {
          setPublicacion(data);
          setLoading(false);
        })
        .catch(() => {
          setPublicacion(null);
          setLoading(false);
        });
    }
  }, [id, publicacionState]);

  if (loading) return <p>Cargando publicación...</p>; // Loading
  if (!publicacion) return <p>No se encontró la publicación.</p>; // Error si no hay publicación

  // Mapas predefinidos según ubicación
  const mapaUbicaciones = {
    Partido_De_Olavarria: "/imagenes/crearpub/mapa-partido.jpg",
    Olavarría: "/imagenes/crearpub/mapa-olavarria.jpg",
    Sierras_Bayas: "/imagenes/crearpub/mapa-sierrasbayas.jpg",
    Villa_Alfredo_Fortabat: "/imagenes/crearpub/mapa-villaalfredofortabat.jpg",
    Hinojo: "/imagenes/crearpub/mapa-hinojo.jpg",
    Colonia_Hinojo: "/imagenes/crearpub/mapa-coloniahinojo.jpg",
    Sierra_Chica: "/imagenes/crearpub/mapa-sierrachica.jpg",
  };

  // Enviar mensaje al prestador
  const handleEnviarMensaje = async () => {
    if (!mensajeTexto.trim()) {
      showToast("⚠️ Escribe un mensaje antes de enviar");
      return;
    }
    try {
      const res = await fetch("http://localhost:3000/mensaje", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contenido: mensajeTexto,
          idEmisor: usuarioId,
          idReceptor: publicacion.profesional?.usuario?.idUsuario,
        }),
      });
      if (!res.ok) throw new Error("Error al enviar mensaje");
      setMensajeTexto(""); 
      showToast("✅ Mensaje enviado correctamente");
    } catch (err) {
      console.error(err);
      showToast("❌ No se pudo enviar el mensaje");
    }
  };

  return (
    <div className="pagina">
      {/* Barra superior con botones */}
      <div className="barra-superior">
        <div className="acciones-superior">
          <button className="btn-volver" onClick={() => window.history.back()}>
            ← Volver
          </button>
        </div>
        <div className="iconos-superiores">
          <button className="btn-accion" onClick={() => setMostrarDenuncia(true)}>🚩 Denunciar</button>
          <button className="btn-accion" onClick={() => setMostrarChat(true)}>💬 Chat</button>
          <button className="btn-accion" onClick={toggleFavorito}>{favorito ? "💔 Quitar" : "❤️ Guardar"}</button>
          <button onClick={handleCompartir} className="btn-accion">🔗 Compartir</button>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="publicacion-wrapper2">
        <ToastContainer />
        <div className="contenido-izquierdo">
          <CarruselImagenes
            imagenes={
              publicacion.imagenes && publicacion.imagenes.length > 0
                ? publicacion.imagenes.map(img => `${API_URL}/${img.replace(/^\/?/, "")}`)
                : [`/imagenes/placeholder.jpg`]
            }
          />
        </div>

        <div className="contenido-derecho">
          <h2 className="titulo-servicio">{publicacion.titulo}</h2>
          <div className="usuario-calificacion">
            <span className="subtitulo">{publicacion.profesional?.usuario?.nombreCompleto || "Desconocido"}</span>
            <Calificacion valorInicial={Math.floor(promedioCalificacion)} onClick={handleClick} />
          </div>

          <div className="desc-mapa">
            <p className="descripcion">{publicacion.descripcion}</p>
            <div className="mapa" data-ubicacion={publicacion.ubicacion.replace(/_/g, " ") || "desconocida"}>
              <img
                src={publicacion.ubicacion && mapaUbicaciones[publicacion.ubicacion] ? mapaUbicaciones[publicacion.ubicacion] : "/imagenes/crearpub/mapa.JPG"}
                alt={`Mapa de ${publicacion.ubicacion || "cobertura"}`}
                onClick={() => setMapaGrande(true)}
              />
            </div>

            {mapaGrande && (
              <div className="modal-mapa" onClick={() => setMapaGrande(false)}>
                <img
                  src={publicacion.ubicacion && mapaUbicaciones[publicacion.ubicacion] ? mapaUbicaciones[publicacion.ubicacion] : "/imagenes/crearpub/mapa.JPG"}
                  alt={`Mapa de ${publicacion.ubicacion || "cobertura"}`}
                />
              </div>
            )}
          </div>

          <h3>Envia un mensaje al prestador</h3>
          <textarea
            className="textarea-stilo"
            placeholder={usuario ? "Escribe aquí un mensaje para el prestador del servicio" : "Debes iniciar sesión para comentar"}
            disabled={!usuario}
            value={mensajeTexto}
            onChange={(e) => setMensajeTexto(e.target.value)}
          ></textarea>

          <button
            className="btn-accion"
            disabled={!usuario}
            title={!usuario ? "Inicia sesión para enviar un mensaje" : "Enviar mensaje"}
            onClick={handleEnviarMensaje}
          >
            Enviar
          </button>
        </div>
      </div>

      {/* Modales */}
      {mostrarChat && (
        <ChatModal
          isOpen={mostrarChat}
          onClose={() => setMostrarChat(false)}
          receptor={publicacion.profesional?.usuario?.nombreCompleto || "Usuario"}
          idReceptor={publicacion.profesional?.usuario?.idUsuario}
          idEmisor={usuario?.idUsuario}
        />
      )}

      {mostrarDenuncia && (
        <DenunciaModal
          isOpen={mostrarDenuncia}
          onClose={() => setMostrarDenuncia(false)}
          publicacionId={publicacion.idPublicacion}
          idEmisor={usuario.idUsuario}
        />
      )}
    </div>
  );
}