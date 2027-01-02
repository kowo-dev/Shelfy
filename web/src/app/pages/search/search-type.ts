import type { MediaType } from '@domain/catalog';

export const SEARCH_TYPES: readonly MediaType[] = [
  'movie',
  'tv_show',
  'anime',
  'manga',
  'webtoon',
  'game',
];

export function toSearchType(value: string | undefined): MediaType {
  return SEARCH_TYPES.find((type) => type === value) ?? 'movie';
}
