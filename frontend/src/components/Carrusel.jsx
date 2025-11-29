import { useEffect, useState } from "react";

const images = [
  "/imagenes/carrusel_pub/isft130.webp",
  "/imagenes/carrusel_pub/iteco20.png",
  "/imagenes/carrusel_pub/santotomas.png",
  "/imagenes/carrusel_pub/usiglo21.png",
];

export default function Carousel() {
  const [currentIndex, setCurrentIndex] = useState(0); // Índice de la imagen activa

  const showNextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length); 
    // Siguiente imagen, vuelve a 0 si llega al final
  };

  const showPrevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length); 
    // Imagen anterior, vuelve al final si estaba en la primera
  };

  // Cambio automático cada 5 segundos
  useEffect(() => {
    const interval = setInterval(showNextImage, 5000);
    return () => clearInterval(interval); // Limpiar intervalo al desmontar
  }, []);

  return (
    <div className="publicidad-inicio">
      {/* Flechas de navegación */}
      <div className="flechas">
        <button onClick={showPrevImage}>◀</button>
        <button onClick={showNextImage}>▶</button>
      </div>

      {/* Renderizado de imágenes */}
      <div className="publicidad">
        {images.map((src, i) => (
          <img
            key={i}
            src={src}
            alt={`Slide ${i + 1}`}
            className={i === currentIndex ? "active" : ""} 
            // Solo la imagen activa recibe la clase "active" para mostrarla
          />
        ))}
      </div>
    </div>
  );
}