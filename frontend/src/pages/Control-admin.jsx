import { useAuth } from "../context/AuthContext"; 
// Hook para obtener usuario autenticado

import { useNavigate } from "react-router-dom"; 
// Hook para navegación programática

import { useState, useEffect } from "react"; 
// Hooks de React para estado y efectos

import ConfirmModal from "../components/ConfirmModal"; 
// Componente modal para confirmar eliminaciones

import { apiFetch, API_URL } from "../services/api"; 
// Función para hacer peticiones HTTP

import "../assets/css/admin.css"; 
// Estilos del panel admin

export default function AdminPanel() {
  const [selectedOption, setSelectedOption] = useState("usuarios"); 
  // Estado para elegir vista: usuarios o publicaciones

  const [usuarios, setUsuarios] = useState([]); 
  // Lista de usuarios del backend

  const [publicaciones, setPublicaciones] = useState([]); 
  // Lista de publicaciones del backend

  const [confirmData, setConfirmData] = useState(null); 
  // Datos para mostrar modal de confirmación

  const [itemToDelete, setItemToDelete] = useState(null); 
  // Objeto que indica qué item eliminar

  const { usuario } = useAuth(); 
  // Usuario logueado
  const usuarioId = usuario?.idUsuario; 
  // ID del usuario logueado

  const navigate = useNavigate(); 
  // Hook para redirecciones

  // Validar rol de acceso al cargar el componente
  useEffect(() => {
    if (!usuario) return;

    if (usuario.rol.idRol !== 1) { 
      // Solo admins (rol 1) pueden acceder
      showToast("❌ Su rol de usuario no le permite acceder", "error"); 
      navigate("/trabajos"); 
      // Redirigir si no es admin
    }
  }, [usuario, navigate]);

  // ----------------------------------------------------------
  // Función para cargar usuarios y publicaciones
  // ----------------------------------------------------------
  const cargarDatos = async () => {
    try {
      const datosUsuarios = await apiFetch(`/usuario`); 
      // Petición GET a backend
      setUsuarios(datosUsuarios); 
      // Guardar en estado

      const pubs = await apiFetch("/publicacion"); 
      // Petición GET publicaciones
      setPublicaciones(pubs); 
      // Guardar en estado
    } catch (err) {
      showToast("Error cargando datos del panel admin:", err); 
      // Manejo de errores
    }
  };

  useEffect(() => {
    cargarDatos(); 
    // Ejecutar al montar el componente
  }, []);

  // ----------------------------------------------------------
  // Confirmación de eliminación
  // ----------------------------------------------------------
  const confirmarEliminacion = (tipo, id) => {
    setItemToDelete({ tipo, id }); 
    // Guardar item a eliminar

    setConfirmData({
      message:
        tipo === "usuario"
          ? "¿Seguro que querés eliminar este usuario?"
          : "¿Seguro que querés eliminar esta publicación?",
    }); 
    // Configurar mensaje del modal
  };

  // ----------------------------------------------------------
  // Manejo de confirmación
  // ----------------------------------------------------------
  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;

    const { tipo, id } = itemToDelete;

    try {
      const endpoint =
        tipo === "usuario"
          ? `/usuario/${id}` 
          : `/publicacion/${id}`; 
      // Elegir endpoint según tipo

      await apiFetch(endpoint, { method: "DELETE" }); 
      // Petición DELETE al backend

      await cargarDatos(); 
      // Recargar datos actualizados
    } catch (err) {
      showToast("Error eliminando:", "error"); 
      // Manejo de errores
    }

    setConfirmData(null); 
    setItemToDelete(null); 
    // Cerrar modal
  };

  const handleCancelDelete = () => {
    setConfirmData(null);
    setItemToDelete(null); 
    // Cancelar eliminación
  };

  // ----------------------------------------------------------
  // Render de la tabla según opción seleccionada
  // ----------------------------------------------------------
  const renderTable = () => {
    switch (selectedOption) {
      case "usuarios":
        return (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Email</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.idUsuario}>
                  <td>{u.idUsuario}</td>
                  <td>{u.nombreCompleto}</td>
                  <td>{u.email}</td>
                  <td>
                    <button 
                      className="btn-eliminar" 
                      onClick={() => confirmarEliminacion("usuario", u.idUsuario)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      case "publicaciones":
        return (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Título</th>
                <th>Autor</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {publicaciones.map((p) => (
                <tr key={p.idPublicacion}>
                  <td>{p.idPublicacion}</td>
                  <td>{p.titulo}</td>
                  <td>{p.profesional.usuario.nombreCompleto}</td>
                  <td>
                    <button 
                      className="btn-eliminar" 
                      onClick={() => confirmarEliminacion("publicacion", p.idPublicacion)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      default:
        return null; 
        // Si no hay opción válida
    }
  };

  // ----------------------------------------------------------
  // JSX principal
  // ----------------------------------------------------------
  return (
    <div className="admin-panel">
      <main className="admin-content">
        <h1>Panel de Administración</h1>

        <div className="selector">
          <label htmlFor="opciones">Seleccionar vista:</label>
          <select
            id="opciones"
            value={selectedOption} 
            onChange={(e) => setSelectedOption(e.target.value)} 
            // Cambiar vista
          >
            <option value="usuarios">Usuarios</option>
            <option value="publicaciones">Publicaciones</option>
          </select>
        </div>

        <div className="tabla-container">{renderTable()}</div>
        {/* Mostrar tabla según opción */}

        {confirmData && (
          <ConfirmModal
            message={confirmData.message} 
            onConfirm={handleConfirmDelete} 
            onCancel={handleCancelDelete} 
            // Modal de confirmación
          />
        )}
      </main>
    </div>
  );
}
