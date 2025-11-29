import { useEffect, useRef } from "react"; // Hooks para efectos y referencias a elementos
import "../assets/css/UserMenu.css"; // Importa estilos específicos del UserMenu

export default function UserMenu({ open, setOpen }) { // Componente menú de usuario
  const ref = useRef(null); // Referencia al contenedor del menú

  // 👇 Cerrar solo el user menu al hacer click fuera de él
  useEffect(() => {
    function handleClickOutside(e) { // Función para detectar clicks fuera
      if (ref.current && !ref.current.contains(e.target)) { // Si el click no está dentro
        setOpen(false); // Cierra el menú, no toca el hamburguesa
      }
    }

    document.addEventListener("mousedown", handleClickOutside); // Escucha clicks en todo el documento
    return () => document.removeEventListener("mousedown", handleClickOutside); // Limpia listener al desmontar
  }, [setOpen]);

  return (
    <div className="um-container" ref={ref}> {/* Contenedor del menú con referencia */}
      <img
        src="imagenes/icono-user.png" // Icono del usuario
        alt="usuario"
        className="um-icon" // Clase para estilos
        onClick={() => setOpen(!open)} // Alterna estado open al hacer click
      />

      {open && ( // Si open es true, muestra el menú
        <ul className="um-menu">
          <li>
            <a href="/admin">Administrador</a> {/* Enlace al panel admin */}
          </li>
          <li>
            <a href="/mensajes">Mensajes</a> {/* Enlace a mensajes */}
          </li>
          <li>
            <a href="/favoritos">Favoritos</a> {/* Enlace a favoritos */}
          </li>
          <li>
            <a href="/configuración">Configuración</a> {/* Enlace a configuración */}
          </li>
          <li>
            <a href="/logout">Salir</a> {/* Enlace para cerrar sesión */}
          </li>
        </ul>
      )}
    </div>
  );
}
