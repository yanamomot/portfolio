// The one lint gate: Next.js's own rules (the plugin's recommended set, with the Core Web Vitals ones as errors) and,
// over the app's TypeScript, the rules of hooks (errors) and effect dependencies (warnings).
// Formatting and types are not ESLint's job here (tsc covers types).
import nextPlugin from '@next/eslint-plugin-next';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default [
  { ignores: ['.next/**', 'node_modules/**', 'next-env.d.ts', 'playwright-report/**', 'test-results/**'] },
  // For every file, not only TypeScript: `next build` reads the plugin and its rules from the config of
  // eslint.config.mjs and package.json, and warns (or fails) when they are missing there.
  {
    plugins: { '@next/next': nextPlugin },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
      // Off: a static export has no image optimizer for next/image; images are pre-sized files (src/ui/Picture.tsx).
      '@next/next/no-img-element': 'off',
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
];
