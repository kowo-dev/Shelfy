import { Location } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { apiErrorInterceptor } from '@core/api/api-error-interceptor';
import { environment } from '@env';
import { provideI18n } from '@i18n';
import { Media } from './media';

@Component({ template: 'Nothing here' })
class Missing {}

const MOVIE = {
  id: 7,
  title: 'Seven',
  originalTitle: 'Se7en',
  overview: 'Two detectives.',
  posterPath: '/a.jpg',
  releaseDate: '1995-09-22',
  runtime: 127,
  genres: ['Crime', 'Mystery', 'Thriller', 'Drama'].map((name, id) => ({ id, name })),
  voteAverage: 8.4,
  isAdult: false,
  productionCompanies: [
    { id: 1, name: 'New Line' },
    { id: 2, name: 'Juno' },
  ],
  director: { id: 3, name: 'David Fincher' },
  trailerUrl: 'https://video.example/a',
};
const GAME = {
  id: 7,
  name: 'Portal',
  summary: null,
  releaseDate: null,
  coverImageId: null,
  genres: [],
  platforms: [
    { id: 1, name: 'PC' },
    { id: 2, name: 'Xbox 360' },
  ],
  developers: [{ id: 3, name: 'Valve' }],
  publishers: [],
  gameModes: [],
  rating: null,
  isAdult: false,
};

describe('Media', () => {
  let server: HttpTestingController;
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'media/:type/:id', component: Media },
            { path: '**', component: Missing },
          ],
          withComponentInputBinding(),
        ),
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
        provideI18n(),
      ],
    });
    server = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => server.verify());

  const open = (url: string) => harness.navigateByUrl(url);
  const settle = () => harness.fixture.whenStable();

  async function answer(path: string, response: object) {
    server.expectOne(`${environment.baseUrl}${path}`).flush(response);
    await settle();
  }

  async function fail(path: string, status: number) {
    server.expectOne(`${environment.baseUrl}${path}`).flush({}, { status, statusText: 'Error' });
    await settle();
  }

  async function openMovie(changes: object = {}) {
    await open('/media/movie/7');
    await answer('/tmdb/movies/7', { ...MOVIE, ...changes });
  }

  const page = () => harness.routeNativeElement;
  const find = (selector: string) => page()?.querySelector(selector);
  const textOf = (selector: string) => find(selector)?.textContent.replace(/\s+/g, ' ').trim();
  const facts = () =>
    Array.from(page()?.querySelectorAll('dl > div') ?? [], (row) => [
      row.querySelector('dt')?.textContent.trim(),
      row.querySelector('dd')?.textContent.trim(),
    ]);

  it('shows a movie', async () => {
    await open('/media/movie/7');
    expect(find('shelfy-spinner')).not.toBeNull();
    await answer('/tmdb/movies/7', MOVIE);

    expect(textOf('h1')).toBe('Seven');
    expect(textOf('header p')).toBe('Movie·1995·Crime·Mystery·Thriller·2h 7m');
    expect(page()?.textContent).toContain('By David Fincher');
    expect(find('[aria-label="Community rating: 4.2 out of 5"]')).not.toBeNull();
    expect(page()?.textContent).toContain('Two detectives.');
    expect(facts()).toEqual([
      ['Release date', 'September 22, 1995'],
      ['Original title', 'Se7en'],
      ['Studios', 'New Line, Juno'],
    ]);
    const trailer = find('a');
    expect(trailer?.getAttribute('href')).toBe(MOVIE.trailerUrl);
    expect(trailer?.getAttribute('target')).toBe('_blank');
    expect(TestBed.inject(Title).getTitle()).toBe('Seven · Shelfy');
  });

  it('shows a game, without what is missing', async () => {
    await open('/media/game/7');
    await answer('/igdb/games/7', GAME);
    expect(textOf('h1')).toBe('Portal');
    expect(textOf('header p')).toBe('Game');
    expect(facts()).toEqual([
      ['Developers', 'Valve'],
      ['Platforms', 'PC, Xbox 360'],
    ]);
    expect(find('a')).toBeNull();
    expect(find('article img')).toBeNull();
    expect(find('shelfy-rating-value')).toBeNull();
    expect(page()?.textContent).not.toContain('Overview');
  });

  it.each([
    [45, '45m'],
    [120, '2h'],
    [148, '2h 28m'],
  ])('writes %i minutes as %s', async (runtime, text) => {
    await openMovie({ runtime });
    expect(textOf('header p')).toMatch(new RegExp(`·${text}$`));
  });

  it('hides an original title equal to the title', async () => {
    await openMovie({ originalTitle: 'Seven' });
    expect(facts().map(([label]) => label)).toEqual(['Release date', 'Studios']);
  });

  it('blurs the cover of an adult work', async () => {
    await openMovie({ isAdult: true });
    expect(textOf('header p')).toMatch(/·18\+$/);
    expect(find('header img')?.classList).toContain('blur-2xl');
  });

  it('replaces a cover that does not load', async () => {
    await openMovie();
    find('header img')?.dispatchEvent(new Event('error'));
    await settle();
    expect(find('header img')).toBeNull();
    expect(find('header shelfy-icon')).not.toBeNull();
  });

  it.each(['/media/banana/12', '/media/book/12', '/media/movie/abc', '/media/game/0'])(
    'finds nothing at %s, and asks nothing',
    async (url) => {
      await open(url);
      await vi.waitFor(() => expect(page()?.textContent).toBe('Nothing here'));
      expect(TestBed.inject(Location).path()).toBe(url);
    },
  );

  it.each([400, 404])('finds nothing when the server answers %i', async (status) => {
    await open('/media/movie/7');
    await fail('/tmdb/movies/7', status);
    await vi.waitFor(() => expect(page()?.textContent).toBe('Nothing here'));
  });

  it('can be asked again after a failure', async () => {
    await open('/media/movie/7');
    await fail('/tmdb/movies/7', 500);
    expect(textOf('h2')).toBe('An unexpected error occurred. Please try again.');
    (find('button') as HTMLButtonElement).click();
    TestBed.tick();
    await answer('/tmdb/movies/7', MOVIE);
    expect(textOf('h1')).toBe('Seven');
  });

  it('follows the address from one work to another', async () => {
    await openMovie();
    await open('/media/game/7');
    expect(find('h1')).toBeNull();
    await answer('/igdb/games/7', GAME);
    expect(textOf('h1')).toBe('Portal');
    expect(TestBed.inject(Title).getTitle()).toBe('Portal · Shelfy');
  });
});
