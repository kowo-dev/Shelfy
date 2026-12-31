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
            group: forbidden.flatMap((target) => [`@${target}`, `@${target}/**`]),
            message: `Not allowed from ${name}.`,
          },
        ],
      },
    ],
  },
});

const TEXT_ATTRIBUTES =
  '/^(brand|heading|label|title|description|placeholder|alt|hint|.*Label|aria-label|aria-description)$/';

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
  {
    files: ['src/app/**/*.html'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...[
          'Text[value=/\\p{L}/u]',
          `TextAttribute[name=${TEXT_ATTRIBUTES}][value=/\\p{L}/u]`,
          ...[0, 1, 2, 3].flatMap((index) => [
            `BoundText Interpolation[strings.${index}=/\\p{L}/u]`,
            `BoundAttribute[name=${TEXT_ATTRIBUTES}] Interpolation[strings.${index}=/\\p{L}/u]`,
          ]),
        ].map((selector) => ({ selector, message: 'Write this text in src/app/i18n.' })),
      ],
    },
  },
  layer('shell', ['pages']),
  layer('pages', ['pages', 'shell']),
  layer('domain', ['pages', 'shell']),
  layer('ui', ['pages', 'shell', 'domain', 'i18n']),
  layer('core', ['pages', 'shell', 'domain', 'ui']),
  layer('util', ['pages', 'shell', 'domain', 'ui', 'core', 'i18n']),
  layer('i18n', ['pages', 'shell', 'domain', 'ui', 'core', 'util']),
  prettier,
);
