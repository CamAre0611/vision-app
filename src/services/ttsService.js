import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';

/**
 * Servicio para manejar la conversión de texto a voz (TTS)
 */
class TTSService {
  constructor() {
    this.isSpeaking = false;
  }

  /**
   * Detiene cualquier voz actual y habla el nuevo texto.
   * @param {string} text - Texto a pronunciar
   * @param {boolean} withHaptic - Si debe vibrar al empezar a hablar
   */
  async speak(text, withHaptic = true) {
    if (withHaptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    // Detener si ya está hablando
    const isSpeakingNow = await Speech.isSpeakingAsync();
    if (isSpeakingNow) {
      await Speech.stop();
    }

    this.isSpeaking = true;

    Speech.speak(text, {
      language: 'es',
      pitch: 1.0,
      rate: 1.0, // Velocidad normal, se podría ajustar por configuración
      onDone: () => {
        this.isSpeaking = false;
      },
      onError: (err) => {
        console.error("Error TTS:", err);
        this.isSpeaking = false;
      }
    });
  }

  /**
   * Detiene la reproducción de voz actual.
   */
  async stop() {
    const isSpeakingNow = await Speech.isSpeakingAsync();
    if (isSpeakingNow) {
      await Speech.stop();
    }
    this.isSpeaking = false;
  }
}

export const ttsService = new TTSService();
