export const UCLA_BLUE = '#2774AE';
export const UCLA_BLUE_LIGHT = '#4A9EDE'; // brighter for dark mode
export const UCLA_GOLD = '#FFD100';

const light = {
  primary: UCLA_BLUE,
  primarySoft: '#EAF2FB',
  gold: UCLA_GOLD,
  // Backgrounds
  background: '#F2F2F7',
  surface: '#FFFFFF',
  surfaceVariant: '#F2F2F7',
  // Text
  text: '#1C1C1E',
  textSecondary: '#6E6E73',
  muted: '#8E8E93',
  // Borders
  border: '#C6C6C8',
  // Navigation
  tint: UCLA_BLUE,
  tabIconDefault: '#AEAEB2',
  tabIconSelected: UCLA_BLUE,
  // Aliases used by components
  card: '#FFFFFF',
  inputBackground: '#FFFFFF',
};

const dark = {
  primary: UCLA_BLUE_LIGHT,
  primarySoft: '#1A2D40',
  gold: UCLA_GOLD,
  // Backgrounds
  background: '#000000',
  surface: '#1C1C1E',
  surfaceVariant: '#2C2C2E',
  // Text
  text: '#FFFFFF',
  textSecondary: '#EBEBF5CC',
  muted: '#8E8E93',
  // Borders
  border: '#38383A',
  // Navigation
  tint: UCLA_BLUE_LIGHT,
  tabIconDefault: '#636366',
  tabIconSelected: UCLA_BLUE_LIGHT,
  // Aliases
  card: '#1C1C1E',
  inputBackground: '#2C2C2E',
};

export default { light, dark };
