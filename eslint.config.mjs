import cypress from 'eslint-plugin-cypress';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['node_modules/**', 'cypress/screenshots/**', 'cypress/videos/**'],
  },
  ...tseslint.configs.recommended,
  {
    files: ['cypress/e2e/**/*.ts', 'cypress/support/**/*.ts'],
    plugins: { cypress },
    rules: {
      ...cypress.configs.recommended.rules,
      '@typescript-eslint/consistent-type-imports': 'error',
      'cypress/no-unnecessary-waiting': 'error',
    },
  },
);
