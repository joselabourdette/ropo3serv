import { useState, useEffect } from "react"; 
// Hooks de React para manejar estado y efectos

import { useAuth } from "../context/AuthContext"; 
// Hook personalizado para acceder a usuario y token

import "../assets/css/configuracionUsuario.css"; 
// Estilos CSS del componente

import { useNavigate } from "react-router-dom"; 
// Hook para navegación programática

import CamposComunes from "../components/CamposComunes"; 
// Componente para campos comunes del usuario

import CamposProfesional from "../components/CamposProfesional"; 
// Componente para campos específicos de profesional

import ProfileImage from "../components/ProfileImage"; 
// Componente para mostrar y cambiar la imagen de perfil

import { apiFetch, API_URL } from "../services/api"; 
// Función para hacer peticiones HTTP al backend y URL base

export default function ConfiguracionUsuario() {
  const { usuario, token } = useAuth(); 
  // Obtenemos datos del usuario autenticado y token
  const [datos, setDatos] = useState(null); 
  // Estado para los datos completos del usuario/profesional
  const [loading, setLoading] = useState(true); 
  // Estado de carga inicial
  const [profileImage, setProfileImage] = useState("/imagenes/icono-user.png"); 
  // Imagen de perfil inicial
  const [selectedFile, setSelectedFile] = useState(null); 
  // Archivo seleccionado para subir nueva imagen
  const [profesiones, setProfesiones] = useState([]); 
  // Lista de profesiones disponibles
  const navigate = useNavigate(); 
  // Hook de navegación

  //
  // 1) Cargar usuario/profesional
  //
  useEffect(() => {
    if (!usuario || !usuario.idUsuario) return; 
    // Si no hay usuario, no hacer nada

    const fetchDatos = async () => {
      try {
        // Traemos usuario completo con su rol
        const dataUsuario = await apiFetch(`/usuario/${usuario.idUsuario}`);
        let dataFinal = dataUsuario;

        // Si el rol es Profesional, traemos también datos de profesional
        if (dataUsuario.rol?.nombreRol === "Profesional") {
          const dataProf = await apiFetch(`/profesional/usuario/${usuario.idUsuario}`);
          dataFinal = dataProf; 
          // dataProf incluye dataProf.usuario
        }

        setDatos(dataFinal); 
        // Guardamos los datos en estado

        // Configurar imagen de perfil
        const imgs = dataFinal.usuario?.imagenes || dataFinal.imagenes || [];
        if (imgs.length > 0) {
          setProfileImage(`${API_URL}${imgs[0]}`);
        }
      } catch (err) {
        console.error("Error cargando datos del usuario:", err); 
        // Manejo de errores → log en consola
      } finally {
        setLoading(false); 
        // Terminó de cargar
      }
    };

    fetchDatos();
  }, [usuario]);

  //
  // 2) Cargar profesiones disponibles
  //
  useEffect(() => {
    const fetchProfesiones = async () => {
      try {
        const lista = await apiFetch("/profesion"); 
        setProfesiones(lista); 
        // Guardamos profesiones en estado
      } catch (err) {
        console.error("Error cargando profesiones:", err); 
        // Manejo de errores
      }
    };

    fetchProfesiones();
  }, []);

  if (loading) return <p>Cargando...</p>; 
  // Mensaje de carga
  if (!datos) return <p>No se encontraron datos del usuario.</p>; 
  // Manejo de error si no hay datos

  //
  // 3) Actualizar campos en estado
  //
  const handleChange = (campo, valor, tipo = "usuario") => {
    setDatos((prev) => {
      const nuevo = structuredClone(prev); 
      // Copia profunda para no mutar directamente

      if (tipo === "usuario" && nuevo.usuario) {
        nuevo.usuario[campo] = valor;
      } else if (tipo === "profesional") {
        nuevo[campo] = valor;
      } else {
        nuevo[campo] = valor;
      }

      return nuevo; 
      // Retorna el nuevo estado
    });
  };

  //
  // 4) Subir archivo de imagen
  //
  async function uploadFileIfNeeded() {
    if (!selectedFile) return null; 
    // Si no hay archivo, no hacemos nada

    const fd = new FormData();
    fd.append("imagenes", selectedFile); 
    // Creamos FormData para subir imagen

    const res = await fetch(
      `${API_URL}/usuario/${usuario.idUsuario}/imagenes`,
      { method: "POST", body: fd } 
      // Petición directa POST
    );

    const data = await res.json().catch(() => null);

    if (!res.ok) throw new Error(data?.message || "Error al subir imagen."); 
    // Manejo de error HTTP

    return data; 
    // Devuelve respuesta con rutas de imágenes
  }

  //
  // 5) Guardar cambios (PATCH)
  //
  const handleGuardar = async () => {
    try {
      let nuevasRutas = null;

      // Subir imagen si corresponde
      if (selectedFile) {
        const uploadResp = await uploadFileIfNeeded();
        nuevasRutas = uploadResp?.imagenes ?? [];
        if (nuevasRutas.length > 0) {
          setProfileImage(`${API_URL}${nuevasRutas[0]}`);
          if (datos.usuario) datos.usuario.imagenes = nuevasRutas;
          else datos.imagenes = nuevasRutas;
        }
      }

      const esProfesional = !!datos.usuario; 
      // Determina si el usuario tiene rol profesional

      if (esProfesional) {
        // Separar payloads
        const { usuario: usuarioPayload, ...profPayload } = datos;

        if (profPayload.profesiones) {
          profPayload.profesionesIds = profPayload.profesiones.map(p =>
            typeof p === "object" ? p.idProfesion : p
          );
          delete profPayload.profesiones; 
          // Preparar payload para backend
        }

        // Actualizar profesional
        await apiFetch(`/profesional/${datos.idProfesional}`, {
          method: "PATCH",
          body: JSON.stringify(profPayload),
        });

        // Actualizar usuario
        if (usuarioPayload) {
          await apiFetch(`/usuario/${usuarioPayload.idUsuario}`, {
            method: "PATCH",
            body: JSON.stringify(usuarioPayload),
          });
        }
      } else {
        // Usuario común
        await apiFetch(`/usuario/${datos.idUsuario}`, {
          method: "PATCH",
          body: JSON.stringify(datos),
        });
      }

      showToast("Datos actualizados con éxito"); 
      // Mostrar mensaje de éxito
      setSelectedFile(null); 
      // Limpiar selección de archivo
    } catch (err) {
      console.error(err);
      showToast("Error al guardar: " + err.message, "error"); 
      // Manejo de errores visual
    }
    navigate("/usuario"); 
    // Redirigir al perfil
  };

  const esProfesional = !!datos.usuario;
  const userData = esProfesional ? datos.usuario : datos;
  // Determinar qué datos pasar a componentes

  return (
    <div className="configuracion-container">
      <div className="configuracion-card">
        <h2>
          {esProfesional
            ? "Ajustes de Perfil Profesional"
            : "Configuración de la cuenta"}
        </h2>

        <ProfileImage
          profileImage={profileImage} 
          setProfileImage={setProfileImage} 
          selectedFile={selectedFile} 
          setSelectedFile={setSelectedFile} 
        />
        {/* Componente para cambiar foto de perfil */}

        <CamposComunes datos={userData} onChange={handleChange} />
        {/* Campos comunes del usuario */}

        {esProfesional && (
          <CamposProfesional
            datos={datos} 
            onChange={handleChange} 
            profesiones={profesiones} 
          />
        )}
        {/* Campos adicionales si es profesional */}

        <div className="form-actions">
          <button className="btn-save" onClick={handleGuardar}>
            Guardar cambios
          </button>

          <button
            className="btn-cancel"
            onClick={() => navigate("/usuario")}
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
