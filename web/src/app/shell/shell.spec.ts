import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ApiError } from '@core/api/api-error';
import { Session } from '@core/session/session';
import { type Account, AccountStore } from '@domain/account';
import { ConfirmService } from '@ui/confirm-dialog/confirm-service';
import { provideIcons } from '@ui/icon/provide-icons';
import { ToastService } from '@ui/toast/toast-service';
import { Subject } from 'rxjs';
import { Shell } from './shell';

const KOWO: Account = { id: '1', username: 'kowo', displayName: 'Kowo', avatarUrl: null };

describe('Shell', () => {
  const expired = new Subject<void>();
  const user = signal<Account | null>(null);
  const unreachable = signal(false);
  const account = { user, unreachable, restore: vi.fn(), logout: vi.fn() };

  beforeEach(() => {
    vi.resetAllMocks();
    user.set(null);
    unreachable.set(false);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideIcons(),
        { provide: Session, useValue: { expired } },
        { provide: AccountStore, useValue: account },
      ],
    });
  });

  async function setup() {
    const fixture = TestBed.createComponent(Shell);
    await fixture.whenStable();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  const messages = () =>
    TestBed.inject(ToastService)
      .toasts()
      .map(({ message }) => message);

  it('shows the sign-in link to a guest, and the menu to a signed-in person', async () => {
    const { fixture, element } = await setup();
    expect(element.querySelector('a[href="/auth/login"]')).not.toBeNull();
    expect(element.querySelector('a[href="/library"]')).toBeNull();

    user.set(KOWO);
    await fixture.whenStable();
    expect(element.querySelector('a[href="/auth/login"]')).toBeNull();
    expect(element.querySelector('shelfy-account-menu')).not.toBeNull();
    expect(element.querySelector('a[href="/library"]')).not.toBeNull();
  });

  it.each(['shelfy-nav-search button', 'shelfy-bottom-nav button'])(
    'opens the search from %s',
    async (button) => {
      const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
      const { element } = await setup();
      element.querySelector<HTMLElement>(button)!.click();
      expect(navigate).toHaveBeenCalledExactlyOnceWith('/search');
    },
  );

  it('says when the session has expired', async () => {
    await setup();
    expired.next();
    expect(messages()).toEqual(['Your session has expired. Please sign in again.']);
  });

  it('offers to retry until the server answers', async () => {
    unreachable.set(true);
    account.restore.mockResolvedValue(undefined);
    const { fixture } = await setup();
    const toasts = TestBed.inject(ToastService);

    toasts.act(toasts.toasts()[0]!.id);
    await fixture.whenStable();
    expect(messages()).toHaveLength(1);

    unreachable.set(false);
    toasts.act(toasts.toasts()[0]!.id);
    await fixture.whenStable();
    expect(account.restore).toHaveBeenCalledTimes(2);
    expect(messages()).toEqual([]);
  });

  it('says so when signing out failed', async () => {
    user.set(KOWO);
    account.logout.mockRejectedValue(new ApiError(0, 'UNKNOWN', ''));
    vi.spyOn(TestBed.inject(ConfirmService), 'ask').mockResolvedValue(true);
    const { fixture, element } = await setup();
    element.querySelector<HTMLElement>('shelfy-account-menu button')!.click();
    await fixture.whenStable();
    element.querySelector<HTMLElement>('button[role="menuitem"]')!.click();
    await fixture.whenStable();
    expect(messages()[0]).toContain("can't be reached");
  });
});
