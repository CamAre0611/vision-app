import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors } from '../theme/colors';

export const AccessibleButton = ({ 
  title, 
  onPress, 
  onLongPress,
  onPressIn,
  onPressOut,
  color = colors.primary, 
  accessibilityLabel, 
  accessibilityHint,
  disabled = false,
  style
}) => {
  
  const handlePress = () => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (onPress) onPress();
  };

  const handleLongPress = () => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    if (onLongPress) onLongPress();
  };

  const handlePressIn = () => {
    if (disabled) return;
    if (onPressIn) onPressIn();
  };

  const handlePressOut = () => {
    if (disabled) return;
    if (onPressOut) onPressOut();
  };

  return (
    <TouchableOpacity
      style={[
        styles.button, 
        { backgroundColor: disabled ? colors.disabled : color },
        style
      ]}
      onPress={handlePress}
      onLongPress={handleLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.7}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
    >
      <Text style={styles.text} adjustsFontSizeToFit numberOfLines={2}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flex: 1,
    margin: 10,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    elevation: 5, // Sombra en Android
    shadowColor: '#000', // Sombra en iOS
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  text: {
    color: colors.background, // Texto oscuro sobre fondo brillante para contraste
    fontSize: 32, // Muy grande
    fontWeight: 'bold',
    textAlign: 'center',
  }
});
