
import * as FileSystem from 'expo-file-system';
import { CONFIG } from '../utils/config';

const OPENAI_API_URL = 'https://api.openai.com/v1';

/**
 * Analiza una imagen usando GPT-4o y devuelve una descripción o respuesta a una pregunta.
 * @param {string} base64Image - Imagen en formato base64
 * @param {string} prompt - Pregunta o instrucción (ej. "¿Qué hay frente a mí?")
 * @returns {Promise<string>} - Respuesta hablada generada por la IA
 */
export const analyzeImage = async (base64Image, prompt = "Describe detalladamente lo que ves en esta imagen. Sé claro, conciso y directo. Evita introducciones como 'Veo que...', simplemente di lo que hay. Si hay texto, léelo.") => {
  if (!CONFIG.OPENAI_API_KEY) throw new Error("Falta la API Key de OpenAI");

  try {
    const response = await fetch(`${OPENAI_API_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${CONFIG.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: CONFIG.VISION_MODEL,
        messages: [
          {
            role: "system",
            content: "Eres un asistente visual experto para personas ciegas. Tu objetivo es describir el entorno de manera útil, leer texto con precisión (OCR) y detectar obstáculos. Sé directo, sin rodeos."
          },
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`,
                  detail: "auto"
                }
              }
            ]
          }
        ],
        max_tokens: 300,
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("OpenAI API Error:", response.status, errorData);
      
      if (response.status === 401) {
        throw new Error("La clave de API de OpenAI es inválida o incorrecta.");
      } else if (response.status === 429) {
        throw new Error("Se han agotado los créditos de OpenAI o excediste el límite de uso.");
      } else if (response.status === 400) {
        throw new Error("La solicitud es incorrecta o la imagen es demasiado pesada.");
      } else {
        throw new Error(`Error del servidor de IA (Código ${response.status}).`);
      }
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error("Error en analyzeImage:", error.message);
    if (error.message.includes("La clave de") || error.message.includes("créditos") || error.message.includes("incorrecta") || error.message.includes("servidor")) {
      throw error;
    }
    throw new Error("No pude conectar con la inteligencia artificial. Revisa tu conexión a internet.");
  }
};

export const transcribeAudio = async (audioUri) => {
  if (!CONFIG.OPENAI_API_KEY) throw new Error("Falta la API Key de OpenAI");

  try {
    // Para React Native / Expo, necesitamos enviar el archivo como FormData
    const formData = new FormData();
    
    // Extraer el nombre del archivo de la URI
    const filename = audioUri.split('/').pop();
    // Determinar el tipo MIME (m4a es común en grabaciones de Expo AV)
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `audio/${match[1]}` : `audio/m4a`;

    formData.append('file', {
      uri: audioUri,
      name: filename,
      type: type,
    });
    formData.append('model', CONFIG.AUDIO_MODEL);
    formData.append('language', 'es'); // Forzar español para mejor precisión

    const response = await fetch(`${OPENAI_API_URL}/audio/transcriptions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${CONFIG.OPENAI_API_KEY}`,
        // No setear Content-Type con FormData, fetch lo hace automáticamente
      },
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("OpenAI API Error:", response.status, errorData);
      throw new Error(`Error de API: ${response.status}`);
    }

    const data = await response.json();
    return data.text;
  } catch (error) {
    console.error("Error en transcribeAudio:", error.message);
    throw new Error("No pude entender el audio. Por favor, intenta hablar de nuevo.");
  }
};

export const askAssistant = async (text) => {
  if (!CONFIG.OPENAI_API_KEY) throw new Error("Falta la API Key de OpenAI");

  try {
    const response = await fetch(`${OPENAI_API_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${CONFIG.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "Eres un asistente de voz empático y directo para una persona ciega. Responde de forma clara y útil."
          },
          {
            role: "user",
            content: text
          }
        ],
        max_tokens: 300,
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("OpenAI API Error:", response.status, errorData);
      throw new Error(`Error de API: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error("Error en askAssistant:", error.message);
    throw new Error("Lo siento, no pude procesar tu solicitud.");
  }
};
