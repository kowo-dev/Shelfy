export type MediaType = 'movie' | 'tv_show' | 'anime' | 'manga' | 'webtoon' | 'book' | 'game';

export type Provider = 'igdb' | 'tmdb' | 'anilist' | 'hardcover' | 'manual';

export interface MediaReference {
  provider: Provider;
  type: MediaType;
  externalId: string;
}

export interface MediaSummary {
  reference: MediaReference;
  title: string;
  coverUrl: string | null;
  year: number | null;
  score: number | null;
}

export interface SearchPage {
  items: MediaSummary[];
  hasNextPage: boolean;
  unavailableProviders: Provider[];
}
