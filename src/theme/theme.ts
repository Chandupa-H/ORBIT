import { Platform } from 'react-native';

import { gradients, palette } from './colors';
import { dimensions, iconSizes, radius, spacing } from './spacing';
import { typography } from './typography';

export const shadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.32,
      shadowRadius: 16,
    },
    android: {
      elevation: 6,
    },
    default: {},
  }),
  glow: Platform.select({
    ios: {
      shadowColor: '#6366F1',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.35,
      shadowRadius: 12,
    },
    android: {
      elevation: 8,
    },
    default: {},
  }),
};

export const theme = {
  colors: palette,
  gradients,
  spacing,
  radius,
  iconSizes,
  dimensions,
  typography,
  shadows,
} as const;

export type OrbitTheme = typeof theme;
