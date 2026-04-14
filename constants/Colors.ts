export const UCLA_BLUE = '#2774AE';
export const UCLA_GOLD = '#FFD100';

const tintColorLight = UCLA_BLUE;
const tintColorDark = UCLA_GOLD;

export default {
  light: {
    text: '#1a1a1a',
    background: '#f8f8f8',
    tint: tintColorLight,
    tabIconDefault: '#aaa',
    tabIconSelected: tintColorLight,
    card: '#fff',
    border: '#e5e5e5',
    muted: '#666',
  },
  dark: {
    text: '#f0f0f0',
    background: '#121212',
    tint: tintColorDark,
    tabIconDefault: '#555',
    tabIconSelected: tintColorDark,
    card: '#1e1e1e',
    border: '#2c2c2c',
    muted: '#999',
  },
};
