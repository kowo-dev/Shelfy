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

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'search', component: Search }], withComponentInputBinding()),
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    server = TestBed.inject(HttpTestingController);
  });

  afterEach(() => server.verify());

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
  const chosenType = () => (find('input[type=radio]:checked') as HTMLInputElement | null)?.value;
  const address = () => TestBed.inject(Router).url;

  function type(text: string) {
    field().value = text;
    field().dispatchEvent(new Event('input'));
  }

  it('fills the field and the type from the address', async () => {
    await open('/search?query=zelda&type=game');
    await answer({});
    expect(field().value).toBe('zelda');
    expect(chosenType()).toBe('game');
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
    (find('input[value=manga]') as HTMLInputElement).click();
    await vi.waitFor(() => expect(address()).toBe('/search?query=zelda&type=manga'), {
      timeout: 200,
    });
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
    expect(textOf('shelfy-empty-state')).toBe(message);
  });
});
