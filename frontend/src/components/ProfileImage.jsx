import { useState } from "react";  
// Importa useState por si lo necesitás localmente (aunque no lo estás usando acá)

export default function ProfileImage({ profileImage, setProfileImage, selectedFile, setSelectedFile }) {
  // Componente que recibe la imagen actual y los setters para actualizar la foto y el archivo seleccionado
  
  const handleImageChange = (event) => {
    // Maneja el cambio cuando el usuario selecciona un archivo en el input
    
    const file = event.target.files[0];   
    // Toma el primer archivo seleccionado (si existe)
    
    if (!file) return;  
    // Si el usuario cancela o no hay archivo, corta la ejecución
    
    // preview local {
    const reader = new FileReader();      
    // Crea un lector de archivos para generar un preview local
    
    reader.onload = (e) => setProfileImage(e.target.result);
    // Cuando el FileReader termina, actualiza la imagen de perfil con una URL base64
    
    reader.readAsDataURL(file);
    // Lee el archivo de imagen y lo convierte en DataURL para mostrar en pantalla
    
    setSelectedFile(file);
    // Guarda el archivo real para luego enviarlo por HTTP al backend
  }

  return (
    <div className="profile-header">
      {/* Contenedor que muestra la foto de perfil y el botón de subir */}
      
      <img src={profileImage} alt="Foto de perfil" className="profile-photo" />
      {/* Muestra la imagen actual (puede ser la del backend o el preview local) */}
      
      <label htmlFor="file-input" className="btn-edit-photo">
        Subir nueva foto
      </label>
      {/* Label estilizado que actúa como botón para seleccionar foto */}
      
      <input
        id="file-input"
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleImageChange}
      />
      {/* Input real oculto; solo acepta imágenes y dispara handleImageChange */}
    </div>
  );
}
