import type { Routes } from '@angular/router';
import type { TranslationKey } from '@i18n';
import { Shell } from '@shell/shell';

export const routes: Routes = [
  {
    path: '',
    component: Shell,
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('@pages/home/home').then((m) => m.Home),
      },
      {
        path: '**',
        title: 'pages.notFound.title' satisfies TranslationKey,
        loadComponent: () => import('@pages/not-found/not-found').then((m) => m.NotFound),
      },
    ],
  },
];
