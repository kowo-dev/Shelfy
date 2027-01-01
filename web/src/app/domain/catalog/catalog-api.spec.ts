import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@env';
import { CatalogApi } from './catalog-api';
import type { MediaType, SearchPage } from './media.model';

describe('CatalogApi', () => {
  let server: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    server = TestBed.inject(HttpTestingController);
  });

  afterEach(() => server.verify());

  function search(type: MediaType, response: object): SearchPage | undefined {
    let received: SearchPage | undefined;
    TestBed.inject(CatalogApi)
      .search('the witcher', type, 1)
      .subscribe((result) => (received = result));
    server.expectOne(({ url }) => url === `${environment.baseUrl}/search`).flush(response);
    return received;
  }

  function coverOf(provider: string, posterPath: string | null) {
    const result = { provider, mediaType: 'movie', externalId: '1', title: 'A', posterPath };
    return search('movie', { results: [result], hasMore: false, unavailableProviders: [] })
      ?.items[0]?.coverUrl;
  }

  it('sends the text, the type and the page', () => {
    TestBed.inject(CatalogApi).search('the witcher', 'game', 2).subscribe();
    const { request } = server.expectOne(({ url }) => url === `${environment.baseUrl}/search`);
    expect(request.method).toBe('GET');
    expect(request.params.get('query')).toBe('the witcher');
    expect(request.params.get('type')).toBe('game');
    expect(request.params.get('page')).toBe('2');
  });

  it('keeps only the useful fields of a result', () => {
    const page = search('game', {
      results: [
        {
          provider: 'igdb',
          mediaType: 'game',
          externalId: '1942',
          title: 'The Witcher 3',
          posterPath: 'co4vw0',
          releaseYear: 2015,
          voteAverage: 9.2,
          overview: 'A monster hunter.',
          isInCollection: true,
        },
      ],
      page: 1,
      hasMore: true,
      unavailableProviders: [],
    });
    expect(page).toEqual({
      items: [
        {
          reference: { provider: 'igdb', type: 'game', externalId: '1942' },
          title: 'The Witcher 3',
          coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big_2x/co4vw0.jpg',
          year: 2015,
          score: 9.2,
        },
      ],
      hasNextPage: true,
      unavailableProviders: [],
    });
  });

  it.each([
    ['tmdb', '/abc.jpg', 'https://image.tmdb.org/t/p/w500/abc.jpg'],
    ['anilist', 'https://img.example/a.png', 'https://img.example/a.png'],
    ['tmdb', null, null],
    ['igdb', '', null],
  ])('builds the %s cover from %s', (provider, posterPath, coverUrl) => {
    expect(coverOf(provider, posterPath)).toBe(coverUrl);
  });

  it('reads a zero score as no score', () => {
    const result = { provider: 'igdb', mediaType: 'game', externalId: '1', title: 'A' };
    const page = search('game', {
      results: [{ ...result, posterPath: null, releaseYear: null, voteAverage: 0 }],
      hasMore: false,
      unavailableProviders: [],
    });
    expect(page?.items[0]?.score).toBeNull();
  });

  it('reports the providers that did not answer', () => {
    const page = search('movie', { results: [], hasMore: false, unavailableProviders: ['tmdb'] });
    expect(page).toEqual({ items: [], hasNextPage: false, unavailableProviders: ['tmdb'] });
  });

  it('cancels the request when nobody listens anymore', () => {
    const subscription = TestBed.inject(CatalogApi).search('zel', 'game', 1).subscribe();
    const pending = server.expectOne(({ url }) => url === `${environment.baseUrl}/search`);
    subscription.unsubscribe();
    expect(pending.cancelled).toBe(true);
  });
});
