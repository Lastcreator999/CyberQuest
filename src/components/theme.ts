import { Platform } from 'react-native';

/** Tokens del sistema de diseño de CyberQuest (ver entrega E3). */
export const colors = {
  bg: '#05080F',
  surface: '#0F172A',
  surface2: '#1E293B',
  border: '#273449',
  text: '#E2E8F0',
  muted: '#94A3B8',
  primary: '#22D3EE',
  success: '#4ADE80',
  warning: '#FACC15',
  accent: '#F472B6',
  error: '#F87171',
  terminal: '#020617',
};

export const mono = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const radius = { sm: 8, md: 12, lg: 16 };
