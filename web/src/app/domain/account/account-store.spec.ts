import { TestBed } from '@angular/core/testing';
import { RELOAD_PAGE } from '@core/session/reload-page';
import { Session } from '@core/session/session';
import { AccountApi } from './account-api';
import { AccountStore } from './account-store';

const KOWO = { id: '1', username: 'kowo', displayName: 'Kowo', avatarUrl: null };
const CREDENTIALS = { email: 'a@example.com', password: 'secret' };

describe('AccountStore', () => {
  const api = { login: vi.fn(), logout: vi.fn(), me: vi.fn() };
  const reload = vi.fn();
  let store: AccountStore;
  let session: Session;

  beforeEach(() => {
    vi.resetAllMocks();
    api.login.mockResolvedValue('token');
    api.me.mockResolvedValue(KOWO);
    TestBed.configureTestingModule({
      providers: [
        { provide: AccountApi, useValue: api },
        { provide: RELOAD_PAGE, useValue: reload },
      ],
    });
    store = TestBed.inject(AccountStore);
    session = TestBed.inject(Session);
  });

  it('signs in, and forgets the user when the session ends', async () => {
    await store.login(CREDENTIALS);
    expect(store.user()).toEqual(KOWO);
    session.clear();
    expect(store.user()).toBeNull();
  });

  it('stays signed out when the user cannot be read', async () => {
    api.me.mockRejectedValue(new Error('down'));
    await expect(store.login(CREDENTIALS)).rejects.toThrow('down');
    expect(session.signedIn()).toBe(false);
  });

  it('restores the user, after a retry if the server was down', async () => {
    const restore = vi.spyOn(session, 'restore').mockRejectedValueOnce(new Error('down'));
    await store.restore();
    expect(store.unreachable()).toBe(true);

    restore.mockImplementation(() => {
      session.start('token');
      return Promise.resolve(true);
    });
    await store.restore();
    expect(store.unreachable()).toBe(false);
    expect(store.user()).toEqual(KOWO);
  });

  it('reloads once signed out, but not when the server did not answer', async () => {
    api.logout.mockRejectedValueOnce(new Error('down'));
    await expect(store.logout()).rejects.toThrow('down');
    expect(reload).not.toHaveBeenCalled();

    api.logout.mockResolvedValue(undefined);
    await store.logout();
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
