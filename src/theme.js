import { createTheme } from '@mantine/core';

export const theme = createTheme({
  primaryColor: 'forest',
  primaryShade: { light: 9, dark: 6 },
  colors: {
    forest: ['#eef7ec', '#dcecd8', '#bfdbb7', '#9fc995', '#7fbb72', '#5fa84f', '#2f7a4f', '#1f5a3b', '#174a31', '#0f3d2b'],
  },
  fontFamily: '"DM Sans", system-ui, sans-serif',
  headings: { fontFamily: '"Bricolage Grotesque", system-ui, sans-serif', fontWeight: '700' },
  defaultRadius: 'md',
});
