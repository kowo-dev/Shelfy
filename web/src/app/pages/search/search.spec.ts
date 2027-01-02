import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { apiErrorInterceptor } from '@core/api/api-error-interceptor';
import { environment } from '@env';
import { Search } from './search';

describe('Search', () => {
  let server: HttpTestingController;
  let harness: RouterTestingHarness;
  let reachBottom: (() => void) | null;

  beforeEach(() => {
    reachBottom = null;
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        readonly observe = vi.fn();
        readonly disconnect = () => (reachBottom = null);

        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          reachBottom = () => callback([{ isIntersecting: true }]);
        }
      },
    );
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'search', component: Search }], withComponentInputBinding()),
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    server = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    server.verify();
  });

  async function open(url: string) {
    harness = await RouterTestingHarness.create(url);
  }

  async function goTo(url: string) {
    await harness.navigateByUrl(url);
  }

  const sent = () => server.expectOne(({ url }) => url === `${environment.baseUrl}/search`);

  async function answer(response: object) {
    sent().flush({ results: [], hasMore: false, unavailableProviders: [], ...response });
    await harness.fixture.whenStable();
  }

  async function fail(status: number) {
    sent().flush({}, { status, statusText: 'Error' });
    await harness.fixture.whenStable();
  }

  const game = (externalId: string, title: string, releaseYear: number | null = null) => ({
    provider: 'igdb',
    mediaType: 'game',
    externalId,
    title,
    posterPath: null,
    releaseYear,
    voteAverage: null,
  });

  const find = (selector: string) => harness.routeNativeElement?.querySelector(selector);
  const textOf = (selector: string) => find(selector)?.textContent.trim();
  const cards = () =>
    Array.from(harness.routeNativeElement?.querySelectorAll('li') ?? [], (card) =>
      card.textContent.trim(),
    );

  it.each(['/search', '/search?query=', '/search?query=%20'])(
    'searches nothing at %s',
    async (url) => {
      await open(url);
      await harness.fixture.whenStable();
      expect(find('ul')).toBeNull();
      expect(find('shelfy-spinner')).toBeNull();
      expect(find('shelfy-empty-state')).toBeNull();
    },
  );

  it('invites to search when nothing is typed', async () => {
    await open('/search');
    expect(textOf('header p')).toBe('Find something new for your shelf.');
  });

  it('shows the results of the address', async () => {
    await open('/search?query=zelda&type=game');
    expect(textOf('header p')).toBe('Results for “zelda”');
    await answer({ results: [game('1', 'Ocarina of Time', 1998), game('2', 'Echoes of Wisdom')] });
    expect(cards()).toHaveLength(2);
    expect(cards()[0]).toMatch(/Ocarina of Time.*1998/s);
  });

  it.each([
    ['/search?query=zelda', 'movie'],
    ['/search?query=zelda&type=banana', 'movie'],
    ['/search?query=zelda&type=book', 'movie'],
    ['/search?query=zelda&type=webtoon', 'webtoon'],
  ])('at %s, searches the type %s', async (url, type) => {
    await open(url);
    const { request } = sent();
    expect(request.params.get('query')).toBe('zelda');
    expect(request.params.get('type')).toBe(type);
  });

  it('searches again when the text or the type changes', async () => {
    await open('/search?query=zelda&type=game');
    await answer({ results: [game('1', 'Ocarina of Time')] });

    await goTo('/search?query=mario&type=game');
    expect(textOf('header p')).toBe('Results for “mario”');
    await answer({ results: [game('2', 'Mario Kart')] });
    expect(cards()).toEqual([expect.stringContaining('Mario Kart')]);

    await goTo('/search?query=mario&type=movie');
    expect(sent().request.params.get('type')).toBe('movie');
  });

  const field = () => find('input[type=search]') as HTMLInputElement;
  const chosenType = () => textOf('[role=tab][aria-selected=true]');
  const tab = (label: string) =>
    Array.from(
      harness.routeNativeElement?.querySelectorAll<HTMLButtonElement>('[role=tab]') ?? [],
    ).find((button) => button.textContent.trim() === label);
  const address = () => TestBed.inject(Router).url;

  function type(text: string) {
    field().value = text;
    field().dispatchEvent(new Event('input'));
  }

  it('fills the field and the type from the address', async () => {
    await open('/search?query=zelda&type=game');
    await answer({});
    expect(field().value).toBe('zelda');
    expect(chosenType()).toBe('Games');
  });

  it('puts the cursor in the field only when nothing is typed', async () => {
    await open('/search');
    document.body.append(harness.fixture.nativeElement as HTMLElement);
    await goTo('/search?query=zelda');
    await answer({});
    field().blur();
    await goTo('/search?query=mario');
    await answer({});
    expect(document.activeElement).not.toBe(field());
    await goTo('/search');
    await harness.fixture.whenStable();
    expect(document.activeElement).toBe(field());
  });

  it('searches once when the typing stops, and keeps the type', async () => {
    await open('/search?type=game');
    for (const text of ['z', 'zel', 'zelda']) type(text);
    expect(address()).toBe('/search?type=game');
    await vi.waitFor(() => expect(address()).toBe('/search?type=game&query=zelda'));
    TestBed.tick();
    await answer({ results: [game('1', 'Ocarina of Time')] });
    expect(cards()).toHaveLength(1);
  });

  it('goes back to the invitation when the field is cleared', async () => {
    await open('/search?query=zelda&type=game');
    await answer({ results: [game('1', 'Ocarina of Time')] });
    type('');
    await vi.waitFor(() => expect(address()).toBe('/search?type=game'));
    await harness.fixture.whenStable();
    expect(textOf('header p')).toBe('Find something new for your shelf.');
    expect(find('ul')).toBeNull();
  });

  it('searches at once when the type changes, and keeps the text', async () => {
    await open('/search?query=zelda&type=game');
    await answer({});
    tab('Manga')?.click();
    await vi.waitFor(() => expect(address()).toBe('/search?query=zelda&type=manga'), {
      timeout: 200,
    });
    TestBed.tick();
    expect(sent().request.params.get('type')).toBe('manga');
  });

  it('shows a spinner until the answer', async () => {
    await open('/search?query=zelda');
    expect(find('shelfy-spinner')).not.toBeNull();
    await answer({ results: [game('1', 'Ocarina of Time')] });
    expect(find('shelfy-spinner')).toBeNull();
  });

  it('hides a result without a title', async () => {
    await open('/search?query=zelda');
    await answer({ results: [game('1', '')] });
    expect(cards()).toEqual([expect.stringContaining('Hidden content')]);
  });

  it('says when nothing was found', async () => {
    await open('/search?query=zelda');
    await answer({ results: [] });
    expect(textOf('shelfy-empty-state')).toBe('No results for “zelda”.');
    expect(find('ul')).toBeNull();
  });

  it('does not take an outage for an absence of results', async () => {
    await open('/search?query=zelda');
    await answer({ results: [], unavailableProviders: ['tmdb'] });
    expect(textOf('shelfy-empty-state')).toContain('This search is unavailable right now.');
  });

  it.each([
    [429, 'Too many attempts. Please wait a minute.'],
    [500, 'An unexpected error occurred. Please try again.'],
  ])('explains the error %i', async (status, message) => {
    await open('/search?query=zelda');
    await fail(status);
    expect(textOf('shelfy-empty-state h2')).toBe(message);
  });

  it('opens the page of a movie or a game, and only those', async () => {
    await open('/search?query=zelda');
    await answer({
      results: [
        game('1', 'Ocarina of Time'),
        { ...game('2', 'The Movie'), provider: 'tmdb', mediaType: 'movie' },
        { ...game('3', 'The Manga'), provider: 'anilist', mediaType: 'manga' },
        game('4', ''),
      ],
    });
    const links = Array.from(
      harness.routeNativeElement?.querySelectorAll('li') ?? [],
      (card) => card.querySelector('a')?.getAttribute('href') ?? null,
    );
    expect(links).toEqual(['/media/game/1', '/media/movie/2', null, null]);
  });

  async function scrollDown() {
    reachBottom?.();
    await harness.fixture.whenStable();
  }

  async function retry() {
    (find('shelfy-empty-state button') as HTMLButtonElement).click();
    await harness.fixture.whenStable();
  }

  it('loads the rest on the way down, until the last page', async () => {
    await open('/search?query=zelda&type=game');
    await answer({ results: [game('1', 'Ocarina of Time')], hasMore: true });

    await scrollDown();
    expect(find('shelfy-spinner')).not.toBeNull();
    expect(cards()).toHaveLength(1);
    const next = sent();
    expect(next.request.params.get('page')).toBe('2');
    next.flush({
      results: [game('1', 'Ocarina of Time'), game('2', 'Echoes of Wisdom')],
      hasMore: false,
      unavailableProviders: [],
    });
    await harness.fixture.whenStable();

    expect(cards()).toEqual([
      expect.stringContaining('Ocarina of Time'),
      expect.stringContaining('Echoes of Wisdom'),
    ]);
    expect(find('shelfy-spinner')).toBeNull();
    expect(reachBottom).toBeNull();
  });

  it('watches the bottom again after each page', async () => {
    await open('/search?query=zelda');
    await answer({ results: [game('1', 'Ocarina of Time')], hasMore: true });
    await scrollDown();
    await answer({ results: [game('2', 'Echoes of Wisdom')], hasMore: true });
    await scrollDown();
    expect(sent().request.params.get('page')).toBe('3');
  });

  it('keeps the results when the rest fails, and retries only the missing page', async () => {
    await open('/search?query=zelda');
    await answer({ results: [game('1', 'Ocarina of Time')], hasMore: true });
    await scrollDown();
    await fail(500);
    expect(cards()).toHaveLength(1);
    expect(textOf('shelfy-empty-state h2')).toBe('An unexpected error occurred. Please try again.');
    expect(reachBottom).toBeNull();

    await retry();
    const again = sent();
    expect(again.request.params.get('page')).toBe('2');
    again.flush({
      results: [game('2', 'Echoes of Wisdom')],
      hasMore: false,
      unavailableProviders: [],
    });
    await harness.fixture.whenStable();
    expect(cards()).toHaveLength(2);
    expect(find('shelfy-empty-state')).toBeNull();
  });

  it('retries after an outage', async () => {
    await open('/search?query=zelda');
    await answer({ unavailableProviders: ['tmdb'] });
    await retry();
    await answer({ results: [game('1', 'Ocarina of Time')] });
    expect(cards()).toHaveLength(1);
  });

  it('drops the rest of the previous search', async () => {
    await open('/search?query=zelda&type=manga');
    await answer({ results: [game('1', 'Ocarina of Time')], hasMore: true });
    await scrollDown();
    const old = sent();
    await goTo('/search?query=zelda&type=game');
    expect(old.cancelled).toBe(true);
    expect(cards()).toEqual([]);
    await answer({ results: [game('2', 'Echoes of Wisdom')] });
    expect(cards()).toEqual([expect.stringContaining('Echoes of Wisdom')]);
  });

  it('cancels the search when the page is left', async () => {
    await open('/search?query=zelda');
    const pending = sent();
    harness.fixture.destroy();
    expect(pending.cancelled).toBe(true);
  });
});
