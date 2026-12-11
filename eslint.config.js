import js from '@eslint/js';
import ts from 'typescript-eslint';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
export default [
  {
    ignores: [
      'node_modules/**',
      '.svelte-kit/**',
      'build/**',
      '.local/**',
      'docs/**',
      'test-results/**',
      'playwright-report/**',
      'supabase/**',
      'src/lib/database.types.ts',
    ],
  },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...svelte.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node, ...globals.serviceworker } },
    rules: { 'svelte/no-navigation-without-resolve': 'off' },
  },
  {
    files: ['**/*.svelte'],
    languageOptions: { parserOptions: { parser: ts.parser, extraFileExtensions: ['.svelte'] } },
  },
  { files: ['**/*.svelte.ts'], languageOptions: { parser: ts.parser } },
];
