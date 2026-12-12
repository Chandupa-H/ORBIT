import { Platform } from 'react-native';

import {
  darkGradients,
  darkPalette,
  lightGradients,
  lightPalette,
  OrbitPalette,
  ThemeMode,
} from './colors';
import { dimensions, iconSizes, radius, spacing } from './spacing';
import { typography } from './typography';

export const shadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.18,
      shadowRadius: 12,
    },
    android: {
      elevation: 4,
    },
    default: {},
  }),
  glow: Platform.select({
    ios: {
      shadowColor: '#6366F1',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.28,
      shadowRadius: 12,
    },
    android: {
      elevation: 6,
    },
    default: {},
  }),
};

export interface OrbitTheme {
  mode: ThemeMode;
  colors: OrbitPalette;
  gradients: typeof darkGradients | typeof lightGradients;
  spacing: typeof spacing;
  radius: typeof radius;
  iconSizes: typeof iconSizes;
  dimensions: typeof dimensions;
  typography: typeof typography;
  shadows: typeof shadows;
}

export function getTheme(mode: ThemeMode): OrbitTheme {
  return {
    mode,
    colors: mode === 'dark' ? darkPalette : lightPalette,
    gradients: mode === 'dark' ? darkGradients : lightGradients,
    spacing,
    radius,
    iconSizes,
    dimensions,
    typography,
    shadows,
  };
}

export const theme = getTheme('dark');
