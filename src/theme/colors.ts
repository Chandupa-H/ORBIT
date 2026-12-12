export type ThemeMode = 'dark' | 'light';

export const darkPalette = {
  spaceVoid: '#050814',
  deepNavy: '#0B1120',
  surface: '#11192C',
  surfaceElevated: '#18233C',
  surfaceGlass: 'rgba(17, 25, 44, 0.82)',

  cosmicBlue: '#3B82F6',
  nebulaIndigo: '#6366F1',
  violetAccent: '#8B5CF6',
  starlightCyan: '#38BDF8',

  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  textInverse: '#050814',

  success: '#10B981',
  successSoft: 'rgba(16, 185, 129, 0.16)',
  warning: '#F59E0B',
  warningSoft: 'rgba(245, 158, 11, 0.16)',
  danger: '#EF4444',
  dangerSoft: 'rgba(239, 68, 68, 0.16)',
  info: '#38BDF8',
  infoSoft: 'rgba(56, 189, 248, 0.16)',

  borderSubtle: 'rgba(148, 163, 184, 0.14)',
  borderAccent: 'rgba(99, 102, 241, 0.42)',
  overlayDark: 'rgba(5, 8, 20, 0.72)',
} as const;

export const lightPalette = {
  spaceVoid: '#F1F5F9',
  deepNavy: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceElevated: '#E2E8F0',
  surfaceGlass: 'rgba(255, 255, 255, 0.88)',

  cosmicBlue: '#2563EB',
  nebulaIndigo: '#4F46E5',
  violetAccent: '#7C3AED',
  starlightCyan: '#0284C7',

  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textInverse: '#FFFFFF',

  success: '#059669',
  successSoft: 'rgba(5, 150, 105, 0.14)',
  warning: '#D97706',
  warningSoft: 'rgba(217, 119, 6, 0.14)',
  danger: '#DC2626',
  dangerSoft: 'rgba(220, 38, 38, 0.12)',
  info: '#0284C7',
  infoSoft: 'rgba(2, 132, 199, 0.12)',

  borderSubtle: 'rgba(15, 23, 42, 0.10)',
  borderAccent: 'rgba(79, 70, 229, 0.35)',
  overlayDark: 'rgba(15, 23, 42, 0.65)',
} as const;

export type OrbitPalette = {
  [K in keyof typeof darkPalette]: string;
};

export const palette = darkPalette;

export const darkGradients = {
  cosmicHero: ['#050814', '#0F172A', '#1E1B4B'] as const,
  cardOverlay: [
    'transparent',
    'rgba(5, 8, 20, 0.65)',
    'rgba(5, 8, 20, 0.96)',
  ] as const,
  primaryButton: ['#3B82F6', '#6366F1'] as const,
  nebulaGlow: [
    'rgba(99, 102, 241, 0.22)',
    'rgba(139, 92, 246, 0.08)',
    'transparent',
  ] as const,
};

export const lightGradients = {
  cosmicHero: ['#E0F2FE', '#EEF2FF', '#F8FAFC'] as const,
  cardOverlay: [
    'transparent',
    'rgba(15, 23, 42, 0.58)',
    'rgba(15, 23, 42, 0.92)',
  ] as const,
  primaryButton: ['#2563EB', '#4F46E5'] as const,
  nebulaGlow: [
    'rgba(79, 70, 229, 0.14)',
    'rgba(56, 189, 248, 0.08)',
    'transparent',
  ] as const,
};

export const gradients = darkGradients;
