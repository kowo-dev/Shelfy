import type { Routes } from '@angular/router';
import type { TranslationKey } from '@i18n';
import { guestOnly } from '@pages/login/guest-only';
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
        path: 'auth/login',
        title: 'pages.login.title' satisfies TranslationKey,
        canActivate: [guestOnly],
        loadComponent: () => import('@pages/login/login').then((m) => m.Login),
      },
      {
        path: 'search',
        title: 'pages.search.title' satisfies TranslationKey,
        loadComponent: () => import('@pages/search/search').then((m) => m.Search),
      },
      {
        path: 'media/:type/:id',
        loadComponent: () => import('@pages/media/media').then((m) => m.Media),
      },
      {
        path: '**',
        title: 'pages.notFound.title' satisfies TranslationKey,
        loadComponent: () => import('@pages/not-found/not-found').then((m) => m.NotFound),
      },
    ],
  },
];
