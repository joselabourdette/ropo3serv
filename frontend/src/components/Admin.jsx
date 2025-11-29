import React from "react"; 
// Importa React (necesario si usás JSX y para tipos de React)

interface SectionProps {
  title: string; // Prop para el título de la sección
  children: React.ReactNode; // Prop para el contenido interno de la sección (cualquier JSX)
}

export default function Section({ title, children }: SectionProps) {
  return (
    <section style={{ marginBottom: "2rem" }}> 
      {/* Contenedor <section> con margen inferior de 2rem */}
      <h2>{title}</h2> 
      {/* Muestra el título recibido por props */}
      {children} 
      {/* Renderiza cualquier contenido pasado dentro del componente */}
    </section>
  );
}
