import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/**', 'website/.docusaurus/**', 'website/build/**', 'playwright-report/**', 'test-results/**'] },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: { globals: globals.node },
    rules: { eqeqeq: 'error', 'no-var': 'error', 'prefer-const': 'error', 'no-eval': 'error' },
  },
  { files: ['src/**/*.js', 'e2e/**/*.js'], languageOptions: { globals: globals.browser } },
];
