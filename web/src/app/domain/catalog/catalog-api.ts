import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '@env';
import { map, type Observable } from 'rxjs';
import type { MediaSummary, MediaType, Provider, SearchPage } from './media.model';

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

@Service()
export class CatalogApi {
  private readonly http = inject(HttpClient);

  search(query: string, type: MediaType, page: number): Observable<SearchPage> {
    return this.http
      .get<SearchResponseDto>(`${environment.baseUrl}/search`, { params: { query, type, page } })
      .pipe(map(toSearchPage));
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
    score: voteAverage === 0 ? null : voteAverage,
  };
}
