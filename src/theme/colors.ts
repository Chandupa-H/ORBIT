export const palette = {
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

export const gradients = {
  cosmicHero: ['#050814', '#0F172A', '#1E1B4B'] as const,
  cardOverlay: ['transparent', 'rgba(5, 8, 20, 0.65)', 'rgba(5, 8, 20, 0.96)'] as const,
  primaryButton: ['#3B82F6', '#6366F1'] as const,
  nebulaGlow: ['rgba(99, 102, 241, 0.22)', 'rgba(139, 92, 246, 0.08)', 'transparent'] as const,
};
