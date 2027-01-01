import type { Params } from '@angular/router';
import { removeQuery } from '@util/url';
import type { IconName } from '../icon/icon';

export interface NavLink {
  path: string;
  label: string;
  icon?: IconName;
  query?: Params | null;
  activePaths?: readonly string[];
}

export function isLinkActive(url: string, link: NavLink): boolean {
  return [link.path, ...(link.activePaths ?? [])].some((path) => isPathActive(url, path));
}

export function isPathActive(url: string, path: string): boolean {
  const clean = removeQuery(url);
  if (path === '/') return clean === '/' || clean === '';
  if (path.endsWith('/')) return clean.startsWith(path);
  return clean === path || clean.startsWith(path + '/');
}
