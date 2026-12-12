import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useOrbitTheme } from '@/theme/ThemeContext';

import { OrbitButton } from './OrbitButton';

interface StateViewProps {
  icon?: keyof typeof Feather.glyphMap;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StateView({
  icon = 'compass',
  title,
  message,
  actionLabel,
  onAction,
}: StateViewProps) {
  const { theme } = useOrbitTheme();

  return (
    <View style={[styles.container, { padding: theme.spacing.xxl }]}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: theme.colors.surfaceElevated,
            borderColor: theme.colors.borderAccent,
            marginBottom: theme.spacing.md,
          },
        ]}>
        <Feather
          name={icon}
          size={theme.iconSizes.xl}
          color={theme.colors.starlightCyan}
        />
      </View>
      <Text
        style={[
          theme.typography.h2,
          styles.title,
          { color: theme.colors.textPrimary, marginBottom: theme.spacing.xs },
        ]}>
        {title}
      </Text>
      <Text
        style={[
          theme.typography.body,
          styles.message,
          { color: theme.colors.textSecondary, marginBottom: theme.spacing.lg },
        ]}>
        {message}
      </Text>
      {actionLabel && onAction ? (
        <OrbitButton
          label={actionLabel}
          onPress={onAction}
          variant="secondary"
          style={styles.button}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 9999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
  },
  button: {
    minWidth: 160,
  },
});
