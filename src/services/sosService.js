import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import { Linking } from 'react-native';
import { CONFIG } from '../utils/config';
import { ttsService } from './ttsService';

/**
 * Activa el modo de emergencia (SOS).
 * Obtiene la ubicación actual y prepara un mensaje de SMS.
 */
export const triggerSOS = async () => {
  try {
    ttsService.speak("Iniciando protocolo de emergencia. Obteniendo tu ubicación.");
    
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      ttsService.speak("No tengo permisos de ubicación. Intentando enviar alerta sin coordenadas.");
      await sendSMSAlert("Ubicación no disponible.");
      return;
    }

    let location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    const { latitude, longitude } = location.coords;
    
    // Crear un enlace de Google Maps
    const mapsLink = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    
    await sendSMSAlert(mapsLink);
    
  } catch (error) {
    console.error("Error en SOS:", error);
    ttsService.speak("Hubo un problema al obtener la ubicación. Intentando llamar a emergencias.");
    callEmergency();
  }
};

/**
 * Abre la app de SMS con un mensaje predefinido.
 * @param {string} locationInfo - Información de la ubicación
 */
const sendSMSAlert = async (locationInfo) => {
  const isAvailable = await SMS.isAvailableAsync();
  
  if (isAvailable) {
    const message = `${CONFIG.DEFAULT_SOS_MESSAGE} ${locationInfo}`;
    ttsService.speak("Enviando mensaje de emergencia. Por favor, confirma el envío en tu pantalla.");
    const { result } = await SMS.sendSMSAsync(
      [CONFIG.DEFAULT_SOS_NUMBER],
      message
    );
    
    if (result === 'sent') {
      ttsService.speak("Mensaje enviado con éxito.");
    }
  } else {
    ttsService.speak("El servicio de mensajes no está disponible. Llamando a emergencias.");
    callEmergency();
  }
};

/**
 * Llama al número de emergencia configurado.
 */
export const callEmergency = () => {
  const url = `tel:${CONFIG.DEFAULT_SOS_NUMBER}`;
  ttsService.speak("Llamando a emergencias.");
  Linking.canOpenURL(url).then(supported => {
    if (supported) {
      Linking.openURL(url);
    } else {
      console.error("No se puede abrir el marcador de llamadas");
    }
  });
};
