import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ApiError } from '@core/api/api-error';
import { type Account, AccountStore } from '@domain/account';
import { provideIcons } from '@ui/icon/provide-icons';
import { guestOnly } from './guest-only';
import { Login } from './login';

@Component({ template: '' })
class HomeStub {}

describe('Login', () => {
  const login = vi.fn();
  const user = signal<Account | null>(null);

  beforeEach(() => {
    vi.resetAllMocks();
    user.set(null);
    TestBed.configureTestingModule({
      providers: [
        provideIcons(),
        provideRouter([
          { path: '', pathMatch: 'full', component: HomeStub },
          { path: 'auth/login', component: Login, canActivate: [guestOnly] },
        ]),
        { provide: AccountStore, useValue: { login, user } },
      ],
    });
  });

  async function open() {
    const harness = await RouterTestingHarness.create('/auth/login');
    const page = harness.routeNativeElement!;
    const submit = async (values: string[]) => {
      page.querySelectorAll('input').forEach((input, index) => {
        input.value = values[index] ?? '';
        input.dispatchEvent(new Event('input'));
      });
      page.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
      await harness.fixture.whenStable();
    };
    return { page, submit };
  }

  it('signs in, then goes home', async () => {
    const { submit } = await open();
    await submit(['a@b.c', 'secret']);
    expect(login).toHaveBeenCalledWith({ email: 'a@b.c', password: 'secret' });
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('asks the server nothing while the form is incomplete', async () => {
    const { page, submit } = await open();
    await submit(['a@b.c', '']);
    expect(login).not.toHaveBeenCalled();
    expect(page.querySelectorAll('[aria-invalid="true"]')).toHaveLength(1);
    expect(page.textContent).toContain('This field is required.');
  });

  it('says why the server refused, and lets the person try again', async () => {
    login.mockRejectedValueOnce(new ApiError(401, 'INVALID_CREDENTIALS', ''));
    const { page, submit } = await open();
    await submit(['a@b.c', 'wrong']);
    expect(page.querySelector('[role="alert"]')?.textContent).toContain(
      'Invalid email or password.',
    );
    await submit(['a@b.c', 'secret']);
    expect(login).toHaveBeenCalledTimes(2);
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('sends someone already signed in to the home page', async () => {
    user.set({ id: '1', username: 'kowo', displayName: 'Kowo', avatarUrl: null });
    await RouterTestingHarness.create('/auth/login');
    expect(TestBed.inject(Router).url).toBe('/');
  });
});
