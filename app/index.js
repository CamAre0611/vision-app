import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useVision } from '../src/hooks/useVision';
import { useVoiceAssistant } from '../src/hooks/useVoiceAssistant';
import { AccessibleButton } from '../src/components/AccessibleButton';
import { colors } from '../src/theme/colors';

export default function Home() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);
  const router = useRouter();

  const { describeEnvironment, readText, isAnalyzing, captureImageForVoice } = useVision(cameraRef);
  const { isRecording, isProcessing, startRecording, stopRecording } = useVoiceAssistant();

  if (!permission) {
    return <View style={styles.container}><Text style={styles.whiteText}>Cargando permisos...</Text></View>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Necesitamos tu permiso para usar la cámara</Text>
        <AccessibleButton title="Otorgar Permiso" onPress={requestPermission} color={colors.primary} />
      </View>
    );
  }

  const handleVoiceStop = async () => {
    // Si el asistente necesita el contexto visual, le pasamos una foto
    const imageBase64 = await captureImageForVoice();
    stopRecording(imageBase64);
  };

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} ref={cameraRef} facing="back">
        <View style={styles.overlay}>
          
          {/* Fila Superior: SOS y Leer Texto */}
          <View style={styles.topRow}>
            <AccessibleButton 
              title="S O S" 
              color={colors.danger}
              onPress={() => router.push('/sos')}
              accessibilityHint="Abre la pantalla de emergencia."
              style={styles.smallButton}
            />
            <AccessibleButton 
              title="Leer Texto" 
              color={colors.success}
              onPress={readText}
              disabled={isAnalyzing || isRecording || isProcessing}
              accessibilityHint="Lee cualquier texto frente a ti."
              style={styles.smallButton}
            />
          </View>

          {/* Botón Principal Visión */}
          <AccessibleButton 
            title={isAnalyzing ? "Analizando..." : "Describir Entorno"} 
            color={colors.primary}
            onPress={describeEnvironment}
            disabled={isAnalyzing || isRecording || isProcessing}
            accessibilityHint="Toca para saber qué hay frente a ti."
            style={styles.bigButton}
          />

          {/* Botón Asistente de Voz */}
          <AccessibleButton 
            title={isRecording ? "Escuchando... Suelta para enviar" : (isProcessing ? "Procesando..." : "Asistente (Mantén Presionado)")} 
            color={isRecording ? colors.danger : colors.secondary}
            onPressIn={startRecording}
            onPressOut={handleVoiceStop}
            disabled={isAnalyzing}
            accessibilityHint="Mantén presionado para hablar conmigo y hacer preguntas."
            style={styles.bigButton}
          />

        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)', // Oscurecer la cámara para resaltar botones
    padding: 10,
    paddingTop: 50, // Espacio para la barra de estado
  },
  topRow: {
    flexDirection: 'row',
    height: '20%',
  },
  smallButton: {
    flex: 1,
    margin: 5,
  },
  bigButton: {
    flex: 2, // Toma el doble de espacio
    margin: 5,
  },
  message: {
    color: colors.text,
    textAlign: 'center',
    fontSize: 24,
    padding: 20,
    marginTop: 100,
  },
  whiteText: {
    color: colors.text,
  }
});
