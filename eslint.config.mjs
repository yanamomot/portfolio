// The one lint gate: Next.js's own rules (the plugin's recommended set, with the Core Web Vitals ones as errors) and,
// over the app's TypeScript, the rules of hooks (errors) and effect dependencies (warnings).
// Formatting is not ESLint's job here, and tsc checks the types; ESLint adds the rules that need them (promises, any).
import nextPlugin from '@next/eslint-plugin-next';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default [
  { ignores: ['.next/**', 'out/**', '.research/**', 'node_modules/**', 'next-env.d.ts', 'playwright-report/**', 'test-results/**'] },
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
  // TypeScript's recommended rules with type information (projectService reads tsconfig.json for each file):
  // no any, no floating or misused promises, no unused variables.
  ...tseslint.configs.recommendedTypeChecked.map((config) => ({ ...config, files: ['**/*.{ts,tsx}'] })),
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      // a `let` that an earlier closure reads (the pen's stopWatching) stays a `let`: a `const` there would be read too early
      'prefer-const': ['error', { ignoreReadBeforeAssign: true }],
    },
  },
];
