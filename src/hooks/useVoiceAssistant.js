import { useState, useEffect } from 'react';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { transcribeAudio, askAssistant, analyzeImage } from '../services/openaiService';
import { ttsService } from '../services/ttsService';

export const useVoiceAssistant = () => {
  const [recording, setRecording] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [permissionResponse, requestPermission] = Audio.usePermissions();

  useEffect(() => {
    // Configurar el modo de audio para iOS/Android al montar el hook
    Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      playThroughEarpieceAndroid: false,
    });
  }, []);

  const startRecording = async () => {
    try {
      if (!permissionResponse || permissionResponse.status !== 'granted') {
        console.log('Solicitando permiso..');
        const response = await requestPermission();
        if (response.status !== 'granted') {
          throw new Error('Permiso de micrófono no concedido');
        }
      }

      await ttsService.stop(); // Detener cualquier habla actual
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      
      // Emitir un pitido de confirmación (opcional, Haptics es suficiente para sordociegos/ciegos)

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      console.log('Iniciando grabación..');
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
      console.log('Grabando');
    } catch (err) {
      console.error('Fallo al iniciar grabación', err);
      ttsService.speak("No pude iniciar la grabación. Revisa los permisos del micrófono.");
    }
  };

  const stopRecording = async (base64Image = null) => {
    console.log('Deteniendo grabación..');
    if (!recording) return;

    setRecording(undefined);
    await recording.stopAndUnloadAsync();
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsProcessing(true);
    
    const uri = recording.getURI();
    console.log('Audio guardado en', uri);

    try {
      ttsService.speak("Procesando...", false);
      
      // 1. Transcribir audio
      const transcribedText = await transcribeAudio(uri);
      console.log('Texto transcrito:', transcribedText);

      // 2. Si hay imagen, enviar la pregunta con la imagen. Si no, solo asistente.
      let respuestaIA = "";
      if (base64Image) {
        respuestaIA = await analyzeImage(base64Image, transcribedText);
      } else {
        respuestaIA = await askAssistant(transcribedText);
      }

      // 3. Hablar la respuesta
      console.log('Respuesta:', respuestaIA);
      await ttsService.speak(respuestaIA);

    } catch (error) {
      console.error(error);
      ttsService.speak("Hubo un error al procesar tu solicitud. Asegúrate de tener conexión a internet y la API configurada.");
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    isRecording: !!recording,
    isProcessing,
    startRecording,
    stopRecording,
  };
};
