import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { checkConfig } from '../src/utils/config';
import { ttsService } from '../src/services/ttsService';

export default function Layout() {
  useEffect(() => {
    // Verificación inicial de configuración
    if (!checkConfig()) {
      setTimeout(() => {
        ttsService.speak("Advertencia. La clave de inteligencia artificial no está configurada. La aplicación no funcionará correctamente.");
      }, 2000); // Esperar a que la app cargue un poco
    } else {
      setTimeout(() => {
        ttsService.speak("Asistente visual activado.");
      }, 1000);
    }
    
    return () => {
      ttsService.stop();
    };
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade', // Transición suave y simple
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="sos" options={{ presentation: 'modal' }} />
      </Stack>
    </>
  );
}
