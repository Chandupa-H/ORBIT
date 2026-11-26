import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';

import { theme } from '@/theme/theme';

type BadgeTone = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  style?: ViewStyle;
}

const toneMap: Record<BadgeTone, { bg: string; fg: string }> = {
  info: { bg: theme.colors.infoSoft, fg: theme.colors.starlightCyan },
  success: { bg: theme.colors.successSoft, fg: theme.colors.success },
  warning: { bg: theme.colors.warningSoft, fg: theme.colors.warning },
  danger: { bg: theme.colors.dangerSoft, fg: theme.colors.danger },
  neutral: { bg: theme.colors.surfaceElevated, fg: theme.colors.textSecondary },
};

export function Badge({ label, tone = 'info', style }: BadgeProps) {
  const palette = toneMap[tone];
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }, style]}>
      <Text style={[styles.text, { color: palette.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xxs,
    borderRadius: theme.radius.full,
  },
  text: {
    ...theme.typography.overline,
    fontSize: 10,
  },
});
