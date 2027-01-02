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

interface MediaDetailBase extends MediaSummary {
  overview: string | null;
  genres: string[];
  releaseDate: string | null;
  isAdult: boolean;
}

export interface MovieDetail extends MediaDetailBase {
  kind: 'movie';
  originalTitle: string | null;
  runtime: number | null;
  director: string | null;
  studios: string[];
  trailerUrl: string | null;
}

export interface GameDetail extends MediaDetailBase {
  kind: 'game';
  developers: string[];
  publishers: string[];
  platforms: string[];
  gameModes: string[];
}

export type MediaDetail = MovieDetail | GameDetail;

export type DetailType = MediaDetail['kind'];
