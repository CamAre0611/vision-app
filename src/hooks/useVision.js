import { useState, useRef } from 'react';
import { analyzeImage } from '../services/openaiService';
import { ttsService } from '../services/ttsService';
import * as Haptics from 'expo-haptics';

export const useVision = (cameraRef) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  /**
   * Captura una foto, la convierte a base64 y la envía a OpenAI para descripción general.
   */
  const describeEnvironment = async () => {
    if (!cameraRef.current) {
      ttsService.speak("La cámara no está lista.");
      return;
    }

    try {
      setIsAnalyzing(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      ttsService.speak("Analizando entorno...", false);

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.5, // Reducir calidad para que sea más rápido
        base64: true,
      });

      const description = await analyzeImage(photo.base64);
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await ttsService.speak(description);

    } catch (error) {
      console.error(error);
      ttsService.speak("No pude describir el entorno. Intenta de nuevo.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  /**
   * Lee el texto visible usando OCR con GPT-4o.
   */
  const readText = async () => {
    if (!cameraRef.current) return;

    try {
      setIsAnalyzing(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      ttsService.speak("Buscando texto para leer...", false);

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8, // Mayor calidad para leer texto
        base64: true,
      });

      const prompt = "Por favor, lee TODO el texto que veas en esta imagen en voz alta. Si no hay texto, di 'No detecto texto en la imagen'.";
      const textRead = await analyzeImage(photo.base64, prompt);
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await ttsService.speak(textRead);

    } catch (error) {
      console.error(error);
      ttsService.speak("Error al leer el documento.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  /**
   * Captura una foto y devuelve solo el base64 sin analizar, útil para usarlo en conjunción con la voz.
   */
  const captureImageForVoice = async () => {
    if (!cameraRef.current) return null;
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.5,
        base64: true,
      });
      return photo.base64;
    } catch (error) {
      console.error("Error capturando foto", error);
      return null;
    }
  };

  return {
    isAnalyzing,
    describeEnvironment,
    readText,
    captureImageForVoice
  };
};
