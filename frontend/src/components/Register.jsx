import { useState } from "react"; // Importa useState para manejar estados locales
import { useNavigate } from "react-router-dom"; // Permite redirigir entre rutas
import { useAuth } from "../context/AuthContext"; // Accede al contexto de autenticación
import { apiFetch } from "../services/api";  // Función personalizada para hacer peticiones HTTP

export default function RegisterLogin() { // Componente principal de Login/Registro
  const [isRegister, setIsRegister] = useState(false); // Controla si se muestra el panel de registro

  // Estados de LOGIN
  const [loginUsuario, setLoginUsuario] = useState(""); // Usuario para login
  const [loginContrasena, setLoginContrasena] = useState(""); // Contraseña para login

  // Estados de REGISTRO
  const [nombreCompleto, setNombreCompleto] = useState(""); // Nombre completo del registro
  const [email, setEmail] = useState(""); // Email del registro
  const [usuario, setUsuario] = useState(""); // Nombre de usuario del registro
  const [password, setPassword] = useState(""); // Contraseña del registro

  const [errors, setErrors] = useState({}); // Guarda errores de validación
  
  const navigate = useNavigate(); // Hook para navegar entre páginas
  const { login } = useAuth(); // Extrae la función login del AuthContext

  // Validaciones
  const validarRegistro = () => { // Función que valida los campos del registro
    const newErrors = {}; // Objeto temporal para los errores
    const regex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/; // Expresión regular para validar emails

    if (nombreCompleto.trim().length < 3) // Si el nombre tiene menos de 3 caracteres
      newErrors.nombreCompleto = "El nombre debe tener al menos 3 caracteres.";
    if (!regex.test(email)) // Valida el email
      newErrors.email = "Correo inválido.";
    if (usuario.length < 4 || usuario.length > 20) // Valida longitud del usuario
      newErrors.usuario = "El usuario debe tener entre 4 y 20 caracteres.";
    if (password.length < 6) // Valida largo de la contraseña
      newErrors.password = "La contraseña debe tener al menos 6 caracteres.";

    setErrors(newErrors); // Guarda los errores en el estado
    return Object.keys(newErrors).length === 0; // Retorna true si no hay errores
  };

  // Limpiar formularios
  const limpiarFormularios = () => { // Reinicia todos los campos
    setLoginUsuario(""); // Limpia usuario de login
    setLoginContrasena(""); // Limpia contraseña de login
    setNombreCompleto(""); // Limpia nombre completo
    setEmail(""); // Limpia email
    setUsuario(""); // Limpia usuario
    setPassword(""); // Limpia contraseña
    setErrors({}); // Limpia errores
  };

  // Registro con apiFetch
  const handleRegister = async (e) => { // Maneja el envío del formulario de registro
    e.preventDefault(); // Evita recarga de página
    if (!validarRegistro()) return; // Si falla la validación, no continúa

    const datos = { // Objeto con los datos para enviar al backend
      nombreCompleto,
      email,
      nombreDeUsuario: usuario,
      contrasena: password,
      idRol: 2,
    };

    try {
      const data = await apiFetch("/auth/register", { // Hace la petición POST al backend
        method: "POST",
        body: JSON.stringify(datos),
      });

      showToast("✅ Usuario registrado. Revisá tu email para activar la cuenta"); // Muestra aviso de éxito
      setIsRegister(false); // Cambia al modo login

    } catch (err) {
      console.error(err); // Muestra error en consola
      showToast("❌ " + err.message, "error"); // Muestra error visual al usuario
    }
  };

  // Login con apiFetch vía AuthContext
  const handleLogin = async (e) => { // Maneja el envío del formulario de login
    e.preventDefault(); // Evita recarga

    if (!loginUsuario || !loginContrasena) { // Verifica que no estén vacíos
      showToast("❌ Cuenta no verificada o credenciales incorrectas", "error");
      return;
    }

    const logueado = await login({ // Llama al login del AuthContext
      nombreDeUsuario: loginUsuario,
      contrasena: loginContrasena,
    });

    if (logueado) { // Si login fue exitoso
      showToast("✅ Login correcto");
    } else { // Si falló
      showToast("❌ Usuario o contraseña incorrectos", "error");
    }
  };

  return (
    <div className="all-register"> {/* Contenedor general */}
      <div className={`container ${isRegister ? "right-panel-active" : ""}`} id="container"> {/* Panel animado dependiendo del modo */}
        
        {/* --- Registro --- */}
        <div className="form-container sign-up-container"> {/* Contenedor del formulario de registro */}
          <form onSubmit={handleRegister}> {/* Formulario de registro */}
            <h1>Registrarse</h1> {/* Título */}
            <input type="text" placeholder="Nombre completo" value={nombreCompleto} onChange={(e) => setNombreCompleto(e.target.value)} /> {/* Input nombre */}
            {errors.nombreCompleto && <small className="error-text">{errors.nombreCompleto}</small>} {/* Error nombre */}

            <input type="email" placeholder="ejemplo@ropo.com" value={email} onChange={(e) => setEmail(e.target.value)} /> {/* Input email */}
            {errors.email && <small className="error-text">{errors.email}</small>} {/* Error email */}

            <input type="text" placeholder="Usuario" value={usuario} onChange={(e) => setUsuario(e.target.value)} /> {/* Input usuario */}
            {errors.usuario && <small className="error-text">{errors.usuario}</small>} {/* Error usuario */}

            <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} /> {/* Input contraseña */}
            {errors.password && <small className="error-text">{errors.password}</small>} {/* Error contraseña */}

            <button type="submit" className="btn-login">Registrarse</button> {/* Botón registrar */}
          </form>
        </div>

        {/* --- Login --- */}
        <div className="form-container sign-in-container"> {/* Contenedor del login */}
          <form onSubmit={handleLogin}> {/* Formulario de login */}
            <h1>Iniciar Sesión</h1> {/* Título */}
            <input type="text" placeholder="Usuario" value={loginUsuario} onChange={(e) => setLoginUsuario(e.target.value)} /> {/* Input usuario */}
            <input type="password" placeholder="Contraseña" value={loginContrasena} onChange={(e) => setLoginContrasena(e.target.value)} /> {/* Input contraseña */}
            <button type="submit" className="btn-login">Iniciar Sesión</button> {/* Botón login */}
          </form>
        </div>

        {/* Overlay */}
        <div className="overlay-container"> {/* Contenedor del overlay */}
          <div className="overlay"> {/* Overlay animado */}
            <div className="overlay-panel overlay-left"> {/* Panel izquierdo */}
              <h1>¿Ya tienes cuenta?</h1> {/* Texto */}
              <p>Inicia sesión</p> {/* Texto */}
              <button className="ghost" onClick={() => { limpiarFormularios(); setIsRegister(false); }}>Iniciar Sesión</button> {/* Cambiar a login */}
            </div>
            <div className="overlay-panel overlay-right"> {/* Panel derecho */}
              <h1>¡Hola!</h1> {/* Texto */}
              <p>Ingresa tus datos para registrarte</p> {/* Texto */}
              <button className="ghost" onClick={() => { limpiarFormularios(); setIsRegister(true); }}>Registrarse</button> {/* Cambiar a registro */}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
