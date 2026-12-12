import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';

import { useOrbitTheme } from '@/theme/ThemeContext';

type BadgeTone = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  style?: ViewStyle;
}

export function Badge({ label, tone = 'info', style }: BadgeProps) {
  const { theme } = useOrbitTheme();

  const toneMap: Record<BadgeTone, { bg: string; fg: string }> = {
    info: { bg: theme.colors.infoSoft, fg: theme.colors.starlightCyan },
    success: { bg: theme.colors.successSoft, fg: theme.colors.success },
    warning: { bg: theme.colors.warningSoft, fg: theme.colors.warning },
    danger: { bg: theme.colors.dangerSoft, fg: theme.colors.danger },
    neutral: {
      bg: theme.colors.surfaceElevated,
      fg: theme.colors.textSecondary,
    },
  };

  const palette = toneMap[tone];
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: palette.bg,
          paddingHorizontal: theme.spacing.sm,
          paddingVertical: theme.spacing.xxs,
          borderRadius: theme.radius.full,
        },
        style,
      ]}>
      <Text
        style={[theme.typography.overline, styles.text, { color: palette.fg }]}
        numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 10,
  },
});
