import Feather from '@expo/vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { useOrbitTheme } from '@/theme/ThemeContext';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface OrbitButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: keyof typeof Feather.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  testID?: string;
}

export function OrbitButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  style,
  testID,
}: OrbitButtonProps) {
  const { theme } = useOrbitTheme();
  const isDisabled = disabled || loading;

  const labelColor =
    variant === 'primary'
      ? '#FFFFFF'
      : variant === 'ghost'
        ? theme.colors.starlightCyan
        : variant === 'danger'
          ? theme.colors.danger
          : theme.colors.textPrimary;

  const content = (
    <View style={styles.content}>
      {loading ? (
        <ActivityIndicator size="small" color={labelColor} />
      ) : (
        <>
          {icon ? (
            <Feather
              name={icon}
              size={theme.iconSizes.sm}
              color={labelColor}
              style={styles.icon}
            />
          ) : null}
          <Text
            style={[
              theme.typography.bodyMedium,
              styles.label,
              { color: labelColor },
            ]}>
            {label}
          </Text>
        </>
      )}
    </View>
  );

  if (variant === 'primary') {
    return (
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [
          styles.base,
          {
            minHeight: theme.dimensions.buttonHeight,
            borderRadius: theme.radius.md,
          },
          isDisabled && styles.disabled,
          pressed && styles.pressed,
          style,
        ]}>
        <LinearGradient
          colors={theme.gradients.primaryButton}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.gradient,
            {
              minHeight: theme.dimensions.buttonHeight,
              paddingHorizontal: theme.spacing.lg,
            },
          ]}>
          {content}
        </LinearGradient>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: theme.dimensions.buttonHeight,
          borderRadius: theme.radius.md,
        },
        variant === 'secondary' && {
          backgroundColor: theme.colors.surfaceElevated,
          borderWidth: 1,
          borderColor: theme.colors.borderSubtle,
          paddingHorizontal: theme.spacing.lg,
        },
        variant === 'ghost' && {
          backgroundColor: 'transparent',
          paddingHorizontal: theme.spacing.md,
        },
        variant === 'danger' && {
          backgroundColor: theme.colors.dangerSoft,
          borderWidth: 1,
          borderColor: theme.colors.danger,
          paddingHorizontal: theme.spacing.lg,
        },
        isDisabled && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradient: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 8,
  },
  label: {
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
});
