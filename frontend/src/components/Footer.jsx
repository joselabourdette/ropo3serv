import { useState } from "react"; // Importa useState para manejar estado local
import { useAuth } from "../context/AuthContext"; // Importa el hook de autenticación
import ChatModal from "../components/ChatModal"; // Importa el componente del modal de chat

export default function Footer() {
  const { usuario } = useAuth(); // Obtiene el usuario autenticado
  const [mostrarChat, setMostrarChat] = useState(false); // Estado para mostrar u ocultar el chat

  const ADMIN_ID = 1; // ID fijo del administrador

  return (
    <footer className="footer"> {/* Contenedor principal del footer */}
      <div className="footer-top"> {/* Parte superior del footer */}
        <div className="footer-col"> {/* Columna del logo */}
          <img
            src="/imagenes/logo_ropo_fondo_transparente.png" // Logo del sitio
            className="footer-logo"
            alt="logo"
          />
          <p>Todos los derechos reservados 2025</p>
        </div>

        <div className="footer-col"> {/* Columna de contacto */}
          <h3>Contáctanos</h3>
          <p>
            <a href="#" onClick={() => setMostrarChat(true)}>Escríbenos</a> {/* Abre modal de chat */}
          </p>
          <p>
            <a href="mailto:ropo@example.com">ropo@example.com</a> {/* Mailto */}
          </p>
        </div>

        <div className="footer-col"> {/* Columna de redes sociales */}
          <h3>Síguenos</h3>
          <p><a href="#">Facebook</a></p>
          <p><a href="#">X</a></p>
          <p><a href="#">Instagram</a></p>
        </div>

        <div className="footer-col subscribe"> {/* Columna de suscripción */}
          <h3>Suscríbete</h3>
          <input type="email" placeholder="Ingrese su email" required /> {/* Input email */}
          <button type="submit">→</button> {/* Botón para enviar */}
        </div>
      </div>

      <div className="footer-bottom"> {/* Parte inferior con links legales */}
        <a href="#">Privacidad</a>
        <a href="#">Términos</a>
        <a href="#">Cookies</a>
        <a href="/nosotros">Nosotros</a>
      </div>

      {/* Modal de chat con el administrador */}
      {mostrarChat && (
        <ChatModal
          isOpen={mostrarChat} // Estado de visibilidad del modal
          onClose={() => setMostrarChat(false)} // Función para cerrar
          receptor="Administrador ROPO" // Nombre del receptor
          idReceptor={ADMIN_ID} // ID del receptor (admin)
          idEmisor={usuario?.idUsuario} // ID del usuario que envía el mensaje
        />
      )}
    </footer>
  );
}
