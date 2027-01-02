import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@env';
import { CatalogApi } from './catalog-api';
import type { DetailType, MediaDetail, MediaType, SearchPage } from './media.model';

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

  function detail(type: DetailType, path: string, response: object): MediaDetail | undefined {
    let received: MediaDetail | undefined;
    TestBed.inject(CatalogApi)
      .detail(type, '7')
      .subscribe((result) => (received = result));
    server.expectOne(`${environment.baseUrl}${path}`).flush(response);
    return received;
  }

  const MOVIE = {
    id: 7,
    title: 'Seven',
    originalTitle: 'Se7en',
    overview: 'Two detectives.',
    posterPath: '/a.jpg',
    releaseDate: '1995-09-22',
    runtime: 127,
    genres: [{ id: 1, name: 'Crime' }],
    voteAverage: 8.4,
    isAdult: false,
    budget: 33,
    productionCompanies: [{ id: 2, name: 'New Line' }],
    director: { id: 3, name: 'David Fincher' },
    trailerUrl: 'https://video.example/a',
  };
  const GAME = {
    id: 7,
    name: 'Portal',
    summary: 'A lab.',
    releaseDate: '2007-10-10',
    coverImageId: 'co1',
    genres: [{ id: 1, name: 'Puzzle' }],
    platforms: [{ id: 2, name: 'PC' }],
    developers: [{ id: 3, name: 'Valve' }],
    publishers: [{ id: 3, name: 'Valve' }],
    gameModes: [{ id: 4, name: 'Single player' }],
    rating: 8.6,
    isAdult: false,
  };

  it('reads a movie', () => {
    expect(detail('movie', '/tmdb/movies/7', MOVIE)).toEqual({
      kind: 'movie',
      reference: { provider: 'tmdb', type: 'movie', externalId: '7' },
      title: 'Seven',
      coverUrl: 'https://image.tmdb.org/t/p/w500/a.jpg',
      year: 1995,
      score: 8.4,
      overview: 'Two detectives.',
      genres: ['Crime'],
      releaseDate: '1995-09-22',
      isAdult: false,
      originalTitle: 'Se7en',
      runtime: 127,
      director: 'David Fincher',
      studios: ['New Line'],
      trailerUrl: 'https://video.example/a',
    });
  });

  it('reads a game', () => {
    expect(detail('game', '/igdb/games/7', GAME)).toEqual({
      kind: 'game',
      reference: { provider: 'igdb', type: 'game', externalId: '7' },
      title: 'Portal',
      coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big_2x/co1.jpg',
      year: 2007,
      score: 8.6,
      overview: 'A lab.',
      genres: ['Puzzle'],
      releaseDate: '2007-10-10',
      isAdult: false,
      developers: ['Valve'],
      publishers: ['Valve'],
      platforms: ['PC'],
      gameModes: ['Single player'],
    });
  });

  it('reads the empty values of a movie and a game as missing', () => {
    const movie = detail('movie', '/tmdb/movies/7', {
      ...MOVIE,
      originalTitle: '',
      overview: '',
      posterPath: null,
      releaseDate: '',
      runtime: 0,
      genres: null,
      voteAverage: 0,
      productionCompanies: null,
      director: null,
      trailerUrl: null,
    });
    expect(movie).toMatchObject({
      coverUrl: null,
      year: null,
      score: null,
      overview: null,
      genres: [],
      releaseDate: null,
      originalTitle: null,
      runtime: null,
      director: null,
      studios: [],
      trailerUrl: null,
    });
    const game = detail('game', '/igdb/games/7', {
      ...GAME,
      summary: null,
      releaseDate: null,
      coverImageId: null,
      platforms: null,
      rating: null,
    });
    expect(game).toMatchObject({
      coverUrl: null,
      year: null,
      score: null,
      overview: null,
      releaseDate: null,
      platforms: [],
    });
  });

  it('cancels the request when nobody listens anymore', () => {
    const subscription = TestBed.inject(CatalogApi).search('zel', 'game', 1).subscribe();
    const pending = server.expectOne(({ url }) => url === `${environment.baseUrl}/search`);
    subscription.unsubscribe();
    expect(pending.cancelled).toBe(true);
  });
});
