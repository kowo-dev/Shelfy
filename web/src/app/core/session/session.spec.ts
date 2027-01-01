import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@env';
import { firstValueFrom } from 'rxjs';
import { ApiError } from '../api/api-error';
import { apiErrorInterceptor } from '../api/api-error-interceptor';
import { RELOAD_PAGE } from './reload-page';
import { Session } from './session';
import { sessionInterceptor } from './session-interceptor';

const REFRESH = `${environment.baseUrl}/auth/refresh`;
const ITEMS = `${environment.baseUrl}/items`;
const REFUSED = { status: 401, statusText: 'Unauthorized' };

const tokenFor = (sub: string, id = 1) => `header.${btoa(JSON.stringify({ sub, id }))}.signature`;

describe('Session', () => {
  let http: HttpTestingController;
  let session: Session;
  let reload: ReturnType<typeof vi.fn<() => void>>;
  let expired: ReturnType<typeof vi.fn<() => void>>;

  beforeEach(() => {
    reload = vi.fn<() => void>();
    expired = vi.fn<() => void>();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor, sessionInterceptor])),
        provideHttpClientTesting(),
        { provide: RELOAD_PAGE, useValue: reload },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    session = TestBed.inject(Session);
    session.expired.subscribe(expired);
  });

  afterEach(() => http.verify());

  const get = (url = ITEMS) =>
    firstValueFrom(TestBed.inject(HttpClient).get(url)).catch((error: unknown) => error);

  const settle = () => new Promise((resolve) => setTimeout(resolve));

  it('sends the token to the API only', () => {
    session.start('abc');
    void get();
    void get('https://images.example.com/a.json');
    void get(`${environment.baseUrl}/auth/anything`);

    const own = http.expectOne(ITEMS).request;
    expect(own.headers.get('Authorization')).toBe('Bearer abc');
    expect(own.withCredentials).toBe(true);
    const other = http.expectOne('https://images.example.com/a.json').request;
    expect(other.headers.has('Authorization')).toBe(false);
    expect(other.withCredentials).toBe(false);
    const auth = http.expectOne(`${environment.baseUrl}/auth/anything`).request;
    expect(auth.headers.has('Authorization')).toBe(false);
    expect(auth.withCredentials).toBe(true);
  });

  it('refreshes once for five refused requests, then sends them again', async () => {
    const fresh = tokenFor('kowo', 2);
    session.start(tokenFor('kowo'));
    const answers = Promise.all([get(), get(), get(), get(), get()]);
    http.match(ITEMS).forEach((sent) => sent.flush(null, REFUSED));

    http.expectOne(REFRESH).flush({ accessToken: fresh });
    await settle();
    const again = http.match(ITEMS);
    expect(again).toHaveLength(5);
    for (const sent of again) {
      expect(sent.request.headers.get('Authorization')).toBe(`Bearer ${fresh}`);
      sent.flush('ok');
    }
    expect(await answers).toEqual(['ok', 'ok', 'ok', 'ok', 'ok']);
  });

  it('uses the new token when a refusal arrives after the refresh', async () => {
    session.start(tokenFor('kowo'));
    const answer = get();
    session.start('new');
    http.expectOne(ITEMS).flush(null, REFUSED);
    await settle();
    const again = http.expectOne(ITEMS);
    expect(again.request.headers.get('Authorization')).toBe('Bearer new');
    again.flush('ok');
    expect(await answer).toBe('ok');
  });

  it('ends the session when the server refuses to refresh it', async () => {
    session.start(tokenFor('kowo'));
    const answer = get();
    http.expectOne(ITEMS).flush(null, REFUSED);
    http.expectOne(REFRESH).flush(null, REFUSED);

    expect(await answer).toBeInstanceOf(ApiError);
    expect(session.signedIn()).toBe(false);
    expect(expired).toHaveBeenCalledTimes(1);
  });

  it.each([0, 429, 503])('keeps the session when the refresh fails with %i', async (status) => {
    session.start(tokenFor('kowo'));
    const answer = get();
    http.expectOne(ITEMS).flush(null, REFUSED);
    const refresh = http.expectOne(REFRESH);
    if (status) refresh.flush(null, { status, statusText: 'Failed' });
    else refresh.error(new ProgressEvent('error'));

    expect(await answer).toMatchObject({ status });
    expect(session.signedIn()).toBe(true);
    expect(expired).not.toHaveBeenCalled();
  });

  it('reloads instead of sending again when the account has changed', async () => {
    session.start(tokenFor('kowo'));
    const answer = get();
    http.expectOne(ITEMS).flush(null, REFUSED);
    http.expectOne(REFRESH).flush({ accessToken: tokenFor('someone') });

    expect(await answer).toBeInstanceOf(Error);
    expect(reload).toHaveBeenCalledTimes(1);
    http.expectNone(ITEMS);
  });

  it('restores the session from the cookie', async () => {
    const restored = session.restore();
    http.expectOne(REFRESH).flush({ accessToken: 'abc' });
    expect(await restored).toBe(true);
    expect(session.token()).toBe('abc');
  });

  it('stays signed out without a cookie, and says nothing', async () => {
    const restored = session.restore();
    http.expectOne(REFRESH).flush(null, { status: 400, statusText: 'Bad Request' });
    expect(await restored).toBe(false);
    expect(expired).not.toHaveBeenCalled();
  });

  it('tells a server failure from a missing session', async () => {
    const restored = session.restore();
    http.expectOne(REFRESH).flush(null, { status: 503, statusText: 'Unavailable' });
    await expect(restored).rejects.toMatchObject({ status: 503 });
  });
});
