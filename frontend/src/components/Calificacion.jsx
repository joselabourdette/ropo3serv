import { useState, useEffect } from "react";

export default function Calificacion({ valorInicial = 0, onClick }) {
  const [valor, setValor] = useState(0); // Estado que guarda la calificación seleccionada
  const [hover, setHover] = useState(0); // Estado que guarda la estrella sobre la que se pasa el mouse

  useEffect(() => {
    const inicial = Math.floor(Number(valorInicial)) || 0; 
    // Convertimos a número entero y establecemos valor inicial
    setValor(inicial);
  }, [valorInicial]); // Se ejecuta al cambiar `valorInicial`

  const handleStarClick = (n) => {
    setValor(n); // Actualiza la calificación seleccionada
    if (onClick) onClick(n); // Llama a la función pasada como prop para notificar al padre
  };

  return (
    <div className="estrellas">
      {[1, 2, 3, 4, 5].map((n) => ( // Genera 5 estrellas
        <i
          key={n}
          className={`fa-star ${n <= (hover || valor) ? "fa-solid" : "fa-regular"}`} 
          // Si la estrella es menor o igual al hover actual o al valor seleccionado, mostramos sólida, sino regular
          onClick={() => handleStarClick(n)}  // Click para seleccionar calificación
          onMouseEnter={() => setHover(n)}   // Hover para mostrar visualmente la calificación temporal
          onMouseLeave={() => setHover(0)}   // Quitar hover al salir del mouse
        ></i>
      ))}
    </div>
  );
}
