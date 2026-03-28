import React, { useRef } from 'react';
import { TouchableOpacity, Text, Animated, ActivityIndicator, View, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'google';
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  style?: any;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  className = '',
  children,
  onPress,
  disabled,
  loading,
  style
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 20
    }).start();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20
    }).start();
  };

  const isDisabled = disabled || loading;

  const getVariantStyle = () => {
    switch (variant) {
      case 'secondary': return styles.secondary;
      case 'ghost': return styles.ghost;
      case 'google': return styles.google;
      default: return styles.primary;
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case 'secondary': return styles.textSecondary;
      case 'ghost': return styles.textGhost;
      case 'google': return styles.textGoogle;
      default: return styles.textPrimary;
    }
  };

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }], width: '100%' }, style]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        style={[
          styles.base,
          getVariantStyle(),
          isDisabled && styles.disabled
        ]}
        activeOpacity={1}
      >
        {loading ? (
          <ActivityIndicator color={variant === 'primary' ? '#050505' : '#F4E0B9'} />
        ) : (
          <View style={styles.content}>
            {typeof children === 'string' ? (
              <Text style={getTextStyle()}>
                {children}
              </Text>
            ) : (
              children
            )}
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  base: {
    width: '100%',
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexDirection: 'row',
  },
  primary: {
    backgroundColor: '#F4E0B9', // gold
  },
  secondary: {
    borderWidth: 1,
    borderColor: 'rgba(244, 224, 185, 0.3)',
    backgroundColor: 'rgba(244, 224, 185, 0.05)',
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  google: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  disabled: {
    opacity: 0.5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingHorizontal: 24,
  },
  textPrimary: {
    color: '#050505', // void
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontSize: 14,
  },
  textSecondary: {
    color: '#F4E0B9',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 14,
  },
  textGhost: {
    color: '#D1D5DB', // gray-300
    fontWeight: 'bold',
  },
  textGoogle: {
    color: '#000000',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 14,
  },
});