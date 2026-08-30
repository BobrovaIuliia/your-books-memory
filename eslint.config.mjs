import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

// Flat-config style kept consistent with the root project's eslint.config.mjs
// (root uses eslint-config-next, which is Next.js-specific and doesn't apply
// here — this uses the standard Vite + React + TypeScript equivalent).
const eslintConfig = defineConfig([
  globalIgnores(['dist/**', 'build/**']),
  js.configs.recommended,
  ...tseslint.configs.recommended,
  reactHooks.configs['recommended-latest'],
  reactRefresh.configs.vite,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
  },
  {
    // Route modules intentionally export both a `loader` function and the
    // route's component (react-router's data-loader pattern, colocating
    // fetch logic with the route it belongs to) — that trips
    // react-refresh's "only export components" rule, which doesn't apply
    // here since these aren't meant to be fast-refreshed in isolation.
    files: ['src/routes/**/*.tsx'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    // Context modules intentionally export both the `*Provider` component
    // and its companion `use*` hook — the standard React context pattern —
    // which trips the same "only export components" rule as above.
    files: ['src/context/**/*.tsx'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
]);

export default eslintConfig;
