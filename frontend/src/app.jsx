import { BrowserRouter as Router, Routes, Route } from "react-router-dom"; 
// Importa componentes de React Router: Router para envolver toda la app, Routes para definir rutas, Route para cada ruta individual

import { AuthProvider } from "./context/AuthContext"; 
// Contexto de autenticación → provee información de usuario y token a toda la app

import Layout from "../src/components/Layout"; 
// Componente Layout que envuelve páginas que comparten header, footer, sidebar, etc.

import Home from "../src/pages/Index"; 
// Página principal (Home)

import AdminPanel from "./pages/Control-admin"; 
// Panel de administración

import BotonesRol from "./pages/Botones-rol"; 
// Página para seleccionar rol de usuario

import PublicacionesPage from "./pages/PublicacionesPage"; 
// Página que lista publicaciones según categorías

import {
  categoriasTrabajos,
  categoriasFormacion,
  categoriasBienestar,
} from "./data/categorias"; 
// Importa arrays de categorías para usar en PublicacionesPage

import CrearPub from "./pages/CrearPub"; 
// Página para crear una nueva publicación

import PublicacionPage from "../src/pages/PublicacionPage"; 
// Página individual de publicación (detalle)

import Login from "../src/pages/Login"; 
// Página de login

import FavoritosPage from "./pages/FavoritosPage"; 
// Página de favoritos del usuario

import MensajesPage from "./pages/MensajesPage"; 
// Página de mensajes entre usuarios

import Usuario from "./pages/Usuario"; 
// Página de perfil de usuario

import ConfiguracionUsuario from "./pages/ConfiguracionUsuario"; 
// Página de configuración de usuario

import ToastContainer from "./components/ToastContainer"; 
// Componente que muestra mensajes emergentes (notificaciones / toasts)

export default function App() {
  return (
    <Router> 
      {/* Router envuelve toda la app para permitir navegación con URLs */}
      <AuthProvider> 
        {/* Contexto global de autenticación, disponible en toda la app */}
        <Routes> 
          {/* Define todas las rutas de la app */}

          {/* Rutas SIN Layout */}
          <Route path="/login" element={<Login />} /> 
          // Ruta de login → no usa Layout
          <Route path="/botones-rol" element={<BotonesRol />} /> 
          // Ruta de selección de rol → no usa Layout

          {/* Rutas CON Layout */}
          <Route element={<Layout />}> 
            {/* Todas las rutas hijas usarán Layout */}
            <Route path="/" element={<Home />} /> 
            // Página principal
            <Route path="/admin" element={<AdminPanel />} /> 
            // Panel de admin
            <Route path="/trabajos" element={<PublicacionesPage categorias={categoriasTrabajos} titulo="Trabajos"/> } /> 
            // Publicaciones de Trabajos
            <Route path="/formacion" element={<PublicacionesPage categorias={categoriasFormacion} titulo="Formación"/>}/> 
            // Publicaciones de Formación
            <Route path="/bienestar" element={<PublicacionesPage categorias={categoriasBienestar} titulo="Bienestar"/> }/> 
            // Publicaciones de Bienestar
            <Route path="/crear-publicacion" element={<CrearPub />} /> 
            // Crear nueva publicación
            <Route path="/publicacion/:id" element={<PublicacionPage />} /> 
            // Detalle de publicación según ID
            <Route path="/favoritos" element={<FavoritosPage />} /> 
            // Favoritos del usuario
            <Route path="/mensajes" element={<MensajesPage />} /> 
            // Mensajes entre usuarios
            <Route path="/usuario" element={<Usuario />} /> 
            // Perfil de usuario
            <Route path="/configuracion-de-usuario" element={<ConfiguracionUsuario />} /> 
            // Configuración de usuario
          </Route>
        </Routes>

        <ToastContainer /> 
        {/* Componente global para mostrar mensajes/toasts en cualquier página */}
      </AuthProvider>
    </Router>
  );
}
