import { useState } from "react"; // Importa el hook useState de React para manejar estados locales

export default function CarruselImagenes({ imagenes }) { // Componente funcional que recibe un arreglo de URLs de imágenes
  const [index, setIndex] = useState(0); // Estado que guarda el índice de la imagen actualmente visible, inicia en 0

  const prev = () => setIndex((i) => (i - 1 + imagenes.length) % imagenes.length); // Función para mostrar la imagen anterior, usando módulo para ciclar
  const next = () => setIndex((i) => (i + 1) % imagenes.length); // Función para mostrar la siguiente imagen, ciclando al inicio si es la última

  return (
    <div className="carousel-container"> {/* Contenedor principal del carrusel */}
      <div className="carousel"> {/* Contenedor de la imagen */}
        <img src={imagenes[index]} alt={`Imagen ${index + 1}`} /> {/* Muestra la imagen actual según el índice */}
      </div>
      <div className="flechas"> {/* Contenedor de botones de navegación */}
        <button onClick={prev}>◀</button> {/* Botón para ir a la imagen anterior */}
        <button onClick={next}>▶</button> {/* Botón para ir a la imagen siguiente */}
      </div>
    </div>
  );
}
