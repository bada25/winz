import { MD3LightTheme } from 'react-native-paper';

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#2E7D32', // Green for positive/profit
    secondary: '#D32F2F', // Red for losses
    tertiary: '#1976D2', // Blue for neutral info
    surface: '#FFFFFF',
    background: '#F5F5F5',
    error: '#D32F2F',
    warning: '#F57C00',
    success: '#2E7D32',
    onPrimary: '#FFFFFF',
    onSecondary: '#FFFFFF',
    onSurface: '#000000',
    onBackground: '#000000',
  },
  roundness: 12,
};

export const colors = {
  profit: '#2E7D32',
  loss: '#D32F2F',
  neutral: '#1976D2',
  warning: '#F57C00',
  background: '#F5F5F5',
  surface: '#FFFFFF',
  text: '#000000',
  textSecondary: '#666666',
  border: '#E0E0E0',
};
