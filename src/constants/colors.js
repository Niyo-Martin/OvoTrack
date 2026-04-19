// src/constants/colors.js
// ─── OvoTrack Design Tokens ─────────────────────────────────────
// Every color in the app is defined here. Never use a raw color
// value like "#2D5A3D" directly in a screen — always import from
// this file. This makes the app easy to re-theme later.

const COLORS = {
  // Primary greens — used for buttons, active states, headers
  primary: '#2D5A3D',
  primaryLight: '#3A7350',
  primaryDark: '#1E3F2B',

  // Accent colors — used for revenue cards, highlights
  accent: '#D4A843',
  accentLight: '#E2C06B',

  // Backgrounds
  cream: '#FAF6F0',
  creamDark: '#F0EBE3',
  white: '#FFFFFF',

  // Text hierarchy
  text: '#1A1A1A',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',

  // Borders
  border: '#E5E1DA',
  borderLight: '#F0ECE5',

  // Feedback colors
  danger: '#DC3545',
  success: '#28A745',

   fontRegular:  'DMSans_400Regular',
  fontMedium: 'DMSans_500Medium',
  fontSemiBold: 'DMSans_600SemiBold',
  fontBold: 'DMSans_700Bold',
  fontExtraBold: 'DMSans_800ExtraBold',
};

export default COLORS;