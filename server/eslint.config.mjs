import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: [
      'node_modules/**',
      'coverage/**',
      'uploads/**',
      '.tmp-uploads/**',
      'test-uploads/**',
    ],
  },

  {
    files: [
      'src/**/*.mjs',
      'test/**/*.mjs',
      'eslint.config.mjs',
    ],

    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.nodeBuiltin,
    },

    rules: {
      ...js.configs.recommended.rules,
    },
  },
];
