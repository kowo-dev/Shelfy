import type { TranslationKey } from '@i18n';
import type { IconName } from '@ui/icon/icon';

interface ShellLink {
  path: string;
  label: TranslationKey;
  icon: IconName;
  signedIn?: boolean;
}

export const NAV_LINKS: readonly ShellLink[] = [
  { path: '/', label: 'shell.navigation.home', icon: 'home' },
  { path: '/library', label: 'shell.navigation.library', icon: 'library', signedIn: true },
  { path: '/community', label: 'shell.navigation.community', icon: 'reviews' },
  { path: '/people', label: 'shell.navigation.people', icon: 'people', signedIn: true },
];

export const ACCOUNT_LINKS: readonly ShellLink[] = [
  { path: '/profile', label: 'shell.account.profile', icon: 'user' },
  { path: '/notifications', label: 'shell.account.notifications', icon: 'bell' },
  { path: '/settings', label: 'shell.account.settings', icon: 'settings' },
];
