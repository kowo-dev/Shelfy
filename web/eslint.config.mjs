import path from 'node:path';
import eslint from '@eslint/js';
import angular from 'angular-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier';
import tailwind from 'eslint-plugin-better-tailwindcss';
import perfectionist from 'eslint-plugin-perfectionist';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import tseslint from 'typescript-eslint';

const APP = path.join(import.meta.dirname, 'src/app');

const FORBIDDEN = {
  shell: ['pages'],
  pages: ['pages', 'shell'],
  domain: ['pages', 'shell'],
  ui: ['pages', 'shell', 'domain'],
  core: ['pages', 'shell', 'domain', 'ui'],
  util: ['pages', 'shell', 'domain', 'ui', 'core', 'i18n'],
  i18n: ['pages', 'shell', 'domain', 'ui', 'core', 'util'],
};

const DOMAINS = ['account', 'catalog', 'library', 'social', 'notifications'];

function locate(file) {
  const [layer, folder] = path.relative(APP, file).split(path.sep);
  return { layer, folder: layer === 'domain' || layer === 'pages' ? folder : undefined };
}

function importProblem(file, source) {
  const from = locate(file);
  if (!Object.hasOwn(FORBIDDEN, from.layer)) return null;

  if (/^\.\.?(\/|$)/.test(source)) {
    const to = locate(path.resolve(path.dirname(file), source));
    const inside = to.layer === from.layer && to.folder === from.folder;
    return inside ? null : `Use an alias to import from outside ${from.folder ?? from.layer}.`;
  }

  const [, layer, folder, deep] = /^@(\w+)(?:\/([^/]+)(\/.*)?)?$/.exec(source) ?? [];
  if (FORBIDDEN[from.layer].includes(layer)) return `Not allowed from ${from.layer}.`;
  if (layer !== 'domain') return null;
  if (deep) return "Import from the domain's index.ts.";
  if (!DOMAINS.includes(folder)) return `Add ${folder} to DOMAINS in eslint.config.mjs.`;
  if (from.layer !== 'domain') return null;
  if (!DOMAINS.includes(from.folder)) return `Add ${from.folder} to DOMAINS in eslint.config.mjs.`;
  if (folder === from.folder) return 'Use a relative path inside a domain.';
  return DOMAINS.indexOf(folder) < DOMAINS.indexOf(from.folder)
    ? null
    : `Not allowed from ${from.folder}.`;
}

const layers = {
  create(context) {
    const check = (node) => {
      const source = node.source?.value ?? node.source?.quasis?.[0].value.cooked;
      const message = typeof source === 'string' && importProblem(context.filename, source);
      if (message) context.report({ node: node.source, message: `'${source}': ${message}` });
    };
    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
      ImportExpression: check,
      TSImportType: check,
    };
  },
};

const TEXT_ATTRIBUTES =
  '/^(brand|heading|label|title|description|placeholder|alt|hint|.*Label|aria-label|aria-description)$/';

const MEMBER_GROUPS = [
  { groupName: 'inject', elementValuePattern: '^inject[<(]' },
  { groupName: 'input', elementValuePattern: '^(input|model)[.<(]' },
  { groupName: 'output', elementValuePattern: '^output[<(]' },
];

const CLASS_CONSTANTS = {
  kind: 'variable',
  name: '^[A-Z][A-Z_]*$',
  match: [{ type: 'strings' }, { type: 'objectValues' }],
};
const HOST_CLASSES = {
  kind: 'callee',
  name: '^(Component|Directive)$',
  match: [{ type: 'objectValues', path: '^host\\.class$' }],
};

export default defineConfig(
  globalIgnores(['dist', 'coverage', '.angular']),
  {
    files: ['**/*.{ts,mjs}'],
    plugins: { 'simple-import-sort': simpleImportSort },
    rules: {
      'simple-import-sort/imports': [
        'error',
        { groups: [['^\\u0000', '^node:', '^@?\\w', '^', '^\\.']] },
      ],
    },
  },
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
      '@typescript-eslint/prefer-nullish-coalescing': [
        'error',
        { ignorePrimitives: { string: true } },
      ],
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
    ignores: ['**/*.spec.ts/**'],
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
  {
    files: ['src/app/**/*.ts'],
    plugins: { shelfy: { rules: { layers } } },
    rules: { 'shelfy/layers': 'error' },
  },
  {
    files: ['src/app/**/*.ts'],
    ignores: ['src/app/core/**', 'src/app/{domain,pages}/**/*-api{,.spec}.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@angular/common/http',
              importNames: ['HttpClient', 'httpResource'],
              message: 'Call the server from core or an *-api.ts file.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/app/**/*.ts'],
    plugins: { perfectionist },
    rules: {
      'perfectionist/sort-classes': [
        'error',
        {
          type: 'unsorted',
          newlinesBetween: 'ignore',
          customGroups: MEMBER_GROUPS,
          groups: [
            'inject',
            'input',
            'output',
            ['property', 'function-property'],
            'constructor',
            'method',
            'protected-method',
            'private-method',
          ],
        },
      ],
    },
  },
  {
    files: ['src/app/**/*.{ts,html}'],
    plugins: { 'better-tailwindcss': tailwind },
    settings: {
      'better-tailwindcss': {
        entryPoint: 'src/styles.css',
        selectors: { extends: [CLASS_CONSTANTS, HOST_CLASSES] },
      },
    },
    rules: { 'better-tailwindcss/enforce-canonical-classes': ['error', { collapse: false }] },
  },
  prettier,
);
