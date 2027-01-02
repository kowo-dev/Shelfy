import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '@env';
import { map, type Observable } from 'rxjs';
import type {
  DetailType,
  GameDetail,
  MediaDetail,
  MediaSummary,
  MediaType,
  MovieDetail,
  Provider,
  SearchPage,
} from './media.model';

interface SearchResultDto {
  provider: Provider;
  mediaType: MediaType;
  externalId: string;
  title: string;
  posterPath: string | null;
  releaseYear: number | null;
  voteAverage: number | null;
}

interface SearchResponseDto {
  results: SearchResultDto[];
  hasMore: boolean;
  unavailableProviders: Provider[];
}

interface NamedDto {
  name: string;
}

interface MovieDto {
  id: number;
  title: string;
  originalTitle: string | null;
  overview: string | null;
  posterPath: string | null;
  releaseDate: string | null;
  runtime: number | null;
  genres: NamedDto[];
  voteAverage: number | null;
  isAdult: boolean;
  productionCompanies: NamedDto[];
  director: NamedDto | null;
  trailerUrl: string | null;
}

interface GameDto {
  id: number;
  name: string;
  summary: string | null;
  releaseDate: string | null;
  coverImageId: string | null;
  genres: NamedDto[];
  platforms: NamedDto[];
  developers: NamedDto[];
  publishers: NamedDto[];
  gameModes: NamedDto[];
  rating: number | null;
  isAdult: boolean;
}

@Service()
export class CatalogApi {
  private readonly http = inject(HttpClient);

  search(query: string, type: MediaType, page: number): Observable<SearchPage> {
    return this.http
      .get<SearchResponseDto>(`${environment.baseUrl}/search`, { params: { query, type, page } })
      .pipe(map(toSearchPage));
  }

  detail(type: DetailType, externalId: string): Observable<MediaDetail> {
    switch (type) {
      case 'movie':
        return this.http
          .get<MovieDto>(`${environment.baseUrl}/tmdb/movies/${externalId}`)
          .pipe(map(toMovieDetail));
      case 'game':
        return this.http
          .get<GameDto>(`${environment.baseUrl}/igdb/games/${externalId}`)
          .pipe(map(toGameDetail));
    }
  }
}

function toSearchPage({ results, hasMore, unavailableProviders }: SearchResponseDto): SearchPage {
  return { items: results.map(toMediaSummary), hasNextPage: hasMore, unavailableProviders };
}

function toCoverUrl(provider: Provider, posterPath: string | null): string | null {
  if (!posterPath) return null;
  switch (provider) {
    case 'igdb':
      return `https://images.igdb.com/igdb/image/upload/t_cover_big_2x/${posterPath}.jpg`;
    case 'tmdb':
      return `https://image.tmdb.org/t/p/w500${posterPath}`;
    default:
      return posterPath;
  }
}

function toMediaSummary({
  provider,
  mediaType,
  externalId,
  title,
  posterPath,
  releaseYear,
  voteAverage,
}: SearchResultDto): MediaSummary {
  return {
    reference: {
      provider,
      type: mediaType,
      externalId,
    },
    title,
    coverUrl: toCoverUrl(provider, posterPath),
    year: releaseYear,
    score: toScore(voteAverage),
  };
}

function toMovieDetail(movie: MovieDto): MovieDetail {
  return {
    kind: 'movie',
    reference: { provider: 'tmdb', type: 'movie', externalId: String(movie.id) },
    title: movie.title,
    coverUrl: toCoverUrl('tmdb', movie.posterPath),
    year: toYear(movie.releaseDate),
    score: toScore(movie.voteAverage),
    overview: movie.overview || null,
    genres: toNames(movie.genres),
    releaseDate: movie.releaseDate || null,
    isAdult: movie.isAdult,
    originalTitle: movie.originalTitle || null,
    runtime: movie.runtime === 0 ? null : movie.runtime,
    director: movie.director?.name ?? null,
    studios: toNames(movie.productionCompanies),
    trailerUrl: movie.trailerUrl || null,
  };
}

function toGameDetail(game: GameDto): GameDetail {
  return {
    kind: 'game',
    reference: { provider: 'igdb', type: 'game', externalId: String(game.id) },
    title: game.name,
    coverUrl: toCoverUrl('igdb', game.coverImageId),
    year: toYear(game.releaseDate),
    score: toScore(game.rating),
    overview: game.summary || null,
    genres: toNames(game.genres),
    releaseDate: game.releaseDate || null,
    isAdult: game.isAdult,
    developers: toNames(game.developers),
    publishers: toNames(game.publishers),
    platforms: toNames(game.platforms),
    gameModes: toNames(game.gameModes),
  };
}

function toScore(average: number | null): number | null {
  return average === 0 ? null : average;
}

function toYear(date: string | null): number | null {
  return date ? Number(date.slice(0, 4)) : null;
}

function toNames(items: NamedDto[] | null): string[] {
  return items?.map(({ name }) => name) ?? [];
}
