import React, { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { triggerSOS, callEmergency } from '../src/services/sosService';
import { AccessibleButton } from '../src/components/AccessibleButton';
import { colors } from '../src/theme/colors';
import { ttsService } from '../src/services/ttsService';

export default function SOSScreen() {
  const router = useRouter();

  useEffect(() => {
    ttsService.speak("Estás en la pantalla de emergencia. Presiona el botón rojo gigante para enviar una alerta, o el botón blanco para volver.");
  }, []);

  const handleSOS = () => {
    triggerSOS();
  };

  const handleCall = () => {
    callEmergency();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>EMERGENCIA</Text>
      
      <AccessibleButton 
        title="Enviar SMS con Ubicación" 
        color={colors.danger}
        onPress={handleSOS}
        accessibilityHint="Toca para enviar un mensaje de texto con tu ubicación a emergencias."
        style={styles.bigButton}
      />

      <AccessibleButton 
        title="Llamar a Emergencias" 
        color={colors.primary}
        onPress={handleCall}
        accessibilityHint="Toca para llamar al número de emergencias."
        style={styles.bigButton}
      />

      <AccessibleButton 
        title="Cancelar y Volver" 
        color={colors.disabled}
        onPress={() => router.back()}
        accessibilityHint="Toca para regresar a la cámara."
        style={styles.cancelButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    color: colors.danger,
    fontSize: 48,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    marginTop: 40,
  },
  bigButton: {
    flex: 2,
    marginVertical: 10,
  },
  cancelButton: {
    flex: 1,
    marginVertical: 10,
  }
});
