/* An ImageResponse cannot read CSS variables, so these literals mirror app/tokens.css (--dark, --dark-2, --on-dark,
   --action, --accent-on-dark). Change a colour there, change it here. */
export const OG_COLORS = {
  dark: '#123F35',
  dark2: '#1E5C4B',
  onDark: '#ffffff',
  action: '#FFC21A',
  accentOnDark: '#FFC21A',
} as const;
