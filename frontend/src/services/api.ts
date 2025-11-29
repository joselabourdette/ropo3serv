export const API_URL = "http://localhost:3000"; 
// URL base del backend → todas las peticiones usarán este prefijo

export async function apiFetch(endpoint: string, options: any = {}) { 
  // Función genérica para hacer fetch al backend
  // endpoint → ruta relativa (ej: '/auth/login')
  // options → configuración de fetch (method, body, headers, etc.)

  const token = localStorage.getItem("token"); 
  // Tomamos el token JWT almacenado en localStorage, si existe

  const headers: any = {
    ...(options.headers || {}), 
    // Copiamos cualquier header que venga en options
  };

  // Solo agrego Content-Type si no se está enviando FormData
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json"; 
    // Indica que el body es JSON
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`; 
    // Agrega el token al header Authorization para rutas protegidas
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options, // Método, body, etc.
    headers,    // Headers finales con Content-Type y Authorization
  });

  // Si la respuesta no es JSON, la leo como texto para no romper
  const text = await response.text();

  let data;
  try {
    data = text ? JSON.parse(text) : null; 
    // Intenta convertir la respuesta a objeto JS
  } catch {
    data = text; 
    // Si no es JSON, dejamos el texto tal cual → permite mensajes simples
  }

  if (!response.ok) {
    const errorMessage = data?.message || data || `Error HTTP ${response.status}`; 
    // Extrae mensaje de error desde JSON o texto
    console.error("❌ apiFetch error:", errorMessage); 
    // Loguea el error en consola
    throw new Error(errorMessage); 
    // Lanza error → permite manejarlo con try/catch en la página
  }

  return data; 
  // Devuelve los datos parseados al componente frontend
}
