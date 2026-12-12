import eslint from '@eslint/js'
import tseslint from 'typescript-eslint'
import nextPlugin from 'eslint-config-next'

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  ...tseslint.configs.stylistic,
  {
    ...nextPlugin,
    rules: {
      ...nextPlugin.rules,
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'warn',
      'react/no-unescaped-entities': 'off',
    },
  },
  {
    ignores: ['.next/', 'node_modules/', 'playwright-report/', 'test-results/', '*.config.js', '*.config.ts'],
  }
)