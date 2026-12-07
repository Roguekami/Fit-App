export const colors = {
  bg: '#F2EDE4',
  card: '#FBF7EF',
  border: '#E8DFD0',
  text: '#1F1A15',
  textSecondary: '#78685A',
  textMuted: '#A0907D',
  accent: '#6B2737',
  accentTint: '#EDDEE2',
  // Safety signals only.
  amber: '#E89A2B',
  amberTint: '#FBEBD3',
  amberBorder: '#F0C98A',
  amberText: '#8A5410',
  success: '#6B7A3E',
  successText: '#4F5C2A',
  successTint: '#E6EBD6',
  successBorder: '#C9D3AE',
  scrim: 'rgba(140,128,121,0.6)',
  quickLogScrim: 'rgba(31,26,21,0.45)',
} as const

export const radius = { card: 16, button: 28, toast: 20, sheet: 24 } as const

export const layout = {
  side: 20,
  touch: 44,
  buttonHeight: 56,
  rowMinHeight: 56,
} as const
