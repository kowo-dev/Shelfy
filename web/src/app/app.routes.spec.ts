import { ApplicationInitStatus } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { LanguageService, provideI18n } from '@i18n';
import { provideIcons } from '@ui/icon/provide-icons';
import { ToastService } from '@ui/toast/toast-service';
import { routes } from './app.routes';

async function startApp(): Promise<void> {
  TestBed.configureTestingModule({
    providers: [provideRouter(routes), provideIcons(), provideI18n()],
  });
  await TestBed.inject(ApplicationInitStatus).donePromise;
}

describe('routes', () => {
  beforeEach(async () => {
    localStorage.clear();
    await startApp();
  });

  it('should show the home page in English inside the shell', async () => {
    const harness = await RouterTestingHarness.create('/');
    await harness.fixture.whenStable();
    expect(harness.routeNativeElement?.querySelector('shelfy-nav-bar')).not.toBeNull();
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('Your library');
    expect(TestBed.inject(Title).getTitle()).toBe('Shelfy');
  });

  it('should show the search page', async () => {
    const harness = await RouterTestingHarness.create('/search');
    await harness.fixture.whenStable();
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('Search');
    expect(TestBed.inject(Title).getTitle()).toBe('Search · Shelfy');
  });

  it('should darken the bar only once the page is scrolled', async () => {
    const harness = await RouterTestingHarness.create('/');
    await harness.fixture.whenStable();
    const background = harness.routeNativeElement?.querySelector('shelfy-nav-bar header > span');
    const main = harness.routeNativeElement?.querySelector('main');
    expect(background?.classList).toContain('opacity-0');

    main!.scrollTop = 1;
    main!.dispatchEvent(new Event('scroll'));
    await harness.fixture.whenStable();
    expect(background?.classList).not.toContain('opacity-0');
  });

  it('should follow the language, and remember it', async () => {
    const harness = await RouterTestingHarness.create('/nowhere');
    await harness.fixture.whenStable();
    expect(harness.routeNativeElement?.textContent).toContain('Page not found');

    TestBed.inject(ToastService).info('Hello');
    await harness.fixture.whenStable();
    const dismiss = harness.routeNativeElement?.querySelector('shelfy-toast-container button');
    expect(dismiss?.getAttribute('aria-label')).toBe('Dismiss notification');

    await TestBed.inject(LanguageService).use('fr');
    await harness.fixture.whenStable();
    expect(TestBed.inject(Title).getTitle()).toBe('Page not found · Shelfy');
    expect(document.documentElement.lang).toBe('fr');

    TestBed.resetTestingModule();
    await startApp();
    expect(TestBed.inject(LanguageService).current()).toBe('fr');
  });
});
