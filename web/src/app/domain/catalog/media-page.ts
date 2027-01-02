import type { DetailType, MediaReference } from './media.model';

export interface MediaPage {
  type: DetailType;
  externalId: string;
}

const DETAIL_TYPES: readonly DetailType[] = ['movie', 'game'];

export function toMediaPage(type: string, externalId: string): MediaPage | null {
  const detailType = DETAIL_TYPES.find((known) => known === type);
  return detailType && /^[1-9]\d*$/.test(externalId) ? { type: detailType, externalId } : null;
}

export function mediaPageLink({ type, externalId }: MediaReference): string[] | null {
  return toMediaPage(type, externalId) ? ['/media', type, externalId] : null;
}
