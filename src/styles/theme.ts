import {
  webDarkTheme,
  webLightTheme,
  type BrandVariants,
  createDarkTheme,
  createLightTheme,
} from '@fluentui/react-components';

// Paleta de marca – violeta/bordó (identidad IDL / Cultura Lavalleja)
const idlBrand: BrandVariants = {
  10: '#030108',
  20: '#160B2E',
  30: '#241350',
  40: '#2F196F',
  50: '#3A2190',
  60: '#462BB0',
  70: '#5437C8',
  80: '#6346DB',
  90: '#7358EC',
  100: '#856CF6',
  110: '#9882FF',
  120: '#AB98FF',
  130: '#BDAEFF',
  140: '#CFC5FF',
  150: '#E0DBFF',
  160: '#F0EDFF',
};

export const idlLightTheme = createLightTheme(idlBrand);
export const idlDarkTheme = createDarkTheme(idlBrand);

export { webLightTheme, webDarkTheme };
