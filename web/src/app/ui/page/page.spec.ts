import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { vi } from 'vitest';
import { Page } from './page';

@Component({
  imports: [Page, RouterOutlet],
  template: `<main shelfyPage><router-outlet /></main>`,
})
class HostComponent {}

describe('Page', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }])],
    });
    const fixture = TestBed.createComponent(HostComponent);
    const router = TestBed.inject(Router);
    router.initialNavigation();
    await router.navigateByUrl('/recipes');
    await fixture.whenStable();
    const main = (fixture.nativeElement as HTMLElement).querySelector('main')!;
    const go = async (url: string) => {
      await router.navigateByUrl(url);
      await fixture.whenStable();
    };
    return { main, go };
  }

  it('goes back to the top on a new page', async () => {
    const { main, go } = await setup();
    main.scrollTop = 400;
    await go('/pantry');
    expect(main.scrollTop).toBe(0);
  });

  it('stays in place when only the filters change', async () => {
    const { main, go } = await setup();
    main.scrollTop = 400;
    await go('/recipes?q=tarte');
    expect(main.scrollTop).toBe(400);
  });

  it('finds its position again on Back', async () => {
    const { main, go } = await setup();
    main.scrollTop = 400;
    await go('/pantry');
    main.scrollTop = 50;
    TestBed.inject(Location).back();
    await vi.waitFor(() => expect(main.scrollTop).toBe(400));
  });
});
