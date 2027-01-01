import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ESLint } from 'eslint';
import tseslint from 'typescript-eslint';

const eslint = new ESLint({
  cwd: import.meta.dirname,
  overrideConfig: [
    tseslint.configs.disableTypeChecked,
    { files: ['**/*.ts'], rules: { '@angular-eslint/no-uncalled-signals': 'off' } },
  ],
});
const RULES = ['shelfy/layers', 'no-restricted-imports'];

async function problems(file, code) {
  const [result] = await eslint.lintText(code, { filePath: `src/app/${file}` });
  const fatal = result.messages.find((message) => message.fatal);
  assert.equal(fatal, undefined, fatal?.message);
  return result.messages.filter(({ ruleId }) => RULES.includes(ruleId));
}

const from = (source) => `import { a } from '${source}';\nexport const b = a;\n`;
const named = (name) =>
  `import { ${name} } from '@angular/common/http';\nexport const b = ${name};\n`;

const REFUSED = [
  ['a higher layer', 'ui/page/page.ts', from('@shell/shell')],
  ['a higher layer, relative', 'ui/page/page.ts', from('../../shell/shell')],
  ['a higher layer, lazy', 'ui/page/page.ts', "export const b = () => import('@shell/shell');\n"],
  ['a higher layer, lazy template', 'ui/a.ts', 'export const b = () => import(`@shell/shell`);\n'],
  ['a higher layer, as a type', 'ui/a.ts', "export type B = import('@shell/shell').Shell;\n"],
  ['a higher layer, re-exported', 'ui/a.ts', "export { a } from '@domain/library';\n"],
  ['a higher layer, all re-exported', 'ui/a.ts', "export * from '@domain/library';\n"],
  ['translations from ui', 'ui/a.ts', from('@i18n')],
  ['a lower layer, relative', 'ui/page/page.ts', from('../../util/path-of')],
  ['another page', 'pages/media/media.ts', from('@pages/home/home')],
  ['another page, relative', 'pages/media/media.ts', from('../home/home')],
  ['a later domain', 'domain/catalog/a.ts', from('@domain/library')],
  ['another domain, relative', 'domain/library/a.ts', from('../catalog')],
  ['its own domain by alias', 'domain/library/a.ts', from('@domain/library')],
  ['a page from a domain', 'domain/library/a.ts', from('@pages/home/home')],
  ['the inside of a domain', 'pages/media/media.ts', from('@domain/library/library-store')],
  ['an unknown domain', 'pages/media/media.ts', from('@domain/imports')],
  ['HttpClient in a page', 'pages/media/media.ts', named('HttpClient')],
  ['HttpClient in a store', 'domain/library/library-store.ts', named('HttpClient')],
  ['httpResource in the shell', 'shell/shell.ts', named('httpResource')],
  ['HttpClient in ui, whatever the name', 'ui/icon-api.ts', named('HttpClient')],
  [
    'all of the HTTP module',
    'pages/media/media.ts',
    "import * as http from '@angular/common/http';\nexport const b = http;\n",
  ],
];

const ALLOWED = [
  ['a lower layer', 'pages/media/media.ts', from('@ui/button/button')],
  ['a neighbour in ui', 'ui/page/page.ts', from('../button/button')],
  ['a file of the same page', 'pages/media/parts/cast.ts', from('../media-data')],
  ['a file of the same domain', 'domain/library/components/a.ts', from('../library-store')],
  ['an earlier domain', 'domain/notifications/a.ts', from('@domain/social')],
  ['a domain from a page', 'pages/media/media.ts', from('@domain/library')],
  [
    'a page from the routes',
    'app.routes.ts',
    "export const b = () => import('@pages/home/home');\n",
  ],
  ['a package', 'domain/library/a.ts', from('@angular/core')],
  ['HttpClient in core', 'core/api/client.ts', named('HttpClient')],
  ['HttpClient in a domain api', 'domain/library/library-api.ts', named('HttpClient')],
  ['httpResource in a page api', 'pages/settings/steam-api.ts', named('httpResource')],
  ['HttpClient in the test of an api', 'domain/library/library-api.spec.ts', named('HttpClient')],
  ['provideHttpClient in a test', 'ui/toast/toast.spec.ts', named('provideHttpClient')],
];

for (const [name, file, code] of REFUSED) {
  test(`refuses ${name}`, async () => assert.equal((await problems(file, code)).length, 1));
}

for (const [name, file, code] of ALLOWED) {
  test(`allows ${name}`, async () => assert.deepEqual(await problems(file, code), []));
}
