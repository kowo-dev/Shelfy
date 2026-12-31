import eslint from '@eslint/js';
import angular from 'angular-eslint';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

// Imports only go down: pages and shell > domain > ui > core > util
const layer = (name, forbidden) => ({
  files: [`src/app/${name}/**/*.ts`],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          { group: ['@domain/*/*'], message: "Import from the domain's index.ts." },
          {
            group: forbidden.map((target) => `@${target}/**`),
            message: `Not allowed from ${name}.`,
          },
        ],
      },
    ],
  },
});

export default defineConfig(
  globalIgnores(['dist', 'coverage', '.angular']),
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'shelfy', style: 'kebab-case' },
      ],
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'shelfy', style: 'camelCase' },
      ],
      '@angular-eslint/computed-must-return': 'error',
      '@angular-eslint/no-uncalled-signals': 'error',
      '@angular-eslint/prefer-output-emitter-ref': 'error',
      '@angular-eslint/prefer-signals': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {
      '@angular-eslint/template/prefer-self-closing-tags': 'error',
    },
  },
  layer('shell', ['pages']),
  layer('pages', ['pages', 'shell']),
  layer('domain', ['pages', 'shell']),
  layer('ui', ['pages', 'shell', 'domain']),
  layer('core', ['pages', 'shell', 'domain', 'ui']),
  layer('util', ['pages', 'shell', 'domain', 'ui', 'core']),
  prettier,
);
