import { createTheme } from '@mantine/core';

export const theme = createTheme({
  primaryColor: 'accent',
  primaryShade: { light: 7, dark: 4 },
  colors: {
    accent: ['#e8fbee', '#c8f3d6', '#9fe8b9', '#71dc99', '#4cd47f', '#2fbb66', '#1f9a52', '#177a41', '#115c32', '#0b4025'],
    dark: ['#d7dde4', '#b4bec9', '#8f9bab', '#6b7889', '#2a3441', '#1f2833', '#161d26', '#0d1117', '#0a0e13', '#06090c'],
  },
  fontFamily: 'Manrope, system-ui, sans-serif',
  headings: { fontFamily: 'Manrope, system-ui, sans-serif', fontWeight: '800' },
  defaultRadius: 'md',
  radius: { xs: '6px', sm: '8px', md: '12px', lg: '16px', xl: '22px' },
  cursorType: 'pointer',
  components: {
    Button: { defaultProps: { radius: 'md', fw: 600 } },
    Paper: { defaultProps: { radius: 'lg' } },
    Card: { defaultProps: { radius: 'lg' } },
  },
});
