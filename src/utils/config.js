// vision-app/src/utils/config.js
// Configuración centralizada de la aplicación

export const CONFIG = {
  // CLAVE API DE OPENAI
  // Para producción, se recomienda usar variables de entorno (.env) con EXPO_PUBLIC_OPENAI_API_KEY
  // o solicitar al usuario que ingrese su propia clave en la aplicación.
  OPENAI_API_KEY: process.env.EXPO_PUBLIC_OPENAI_API_KEY || "", 
  
  // Teléfono de emergencia predeterminado (puede ser modificado por el usuario)
  DEFAULT_SOS_NUMBER: "911", 
  DEFAULT_SOS_MESSAGE: "¡Emergencia! Soy una persona con discapacidad visual y necesito ayuda. Mi ubicación actual es:",
  
  // Modelos de IA
  VISION_MODEL: "gpt-4o",
  AUDIO_MODEL: "whisper-1",
};

// Verificación de configuración
export const checkConfig = () => {
  if (!CONFIG.OPENAI_API_KEY) {
    console.warn("ADVERTENCIA: No se ha configurado la API Key de OpenAI. Las funciones de IA no funcionarán.");
    return false;
  }
  return true;
};
