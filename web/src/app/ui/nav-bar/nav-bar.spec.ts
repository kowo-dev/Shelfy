import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterLink } from '@angular/router';
import { AccountMenu } from '../account-menu/account-menu';
import { AccountMenuItem } from '../account-menu/account-menu-item';
import { NavSearch } from '../nav-search/nav-search';
import { NavBar } from './nav-bar';
import { isPathActive, type NavLink } from './nav-link';

@Component({
  imports: [AccountMenu, AccountMenuItem, NavBar, NavSearch, RouterLink],
  template: `
    <shelfy-nav-bar
      brand="Huby"
      [links]="links"
      [overlay]="overlay()"
      [solidAt]="100"
      [scrollTarget]="scroller"
    >
      <img navLogo alt="" />
      <shelfy-nav-search (opened)="searches = searches + 1">Rechercher</shelfy-nav-search>
      <shelfy-account-menu [user]="{ displayName: 'Marie Dupont', username: 'marie' }">
        <a shelfyAccountMenuItem icon="user" [meta]="3" routerLink="/profile">Profil</a>
        <button shelfyAccountMenuItem type="button" (click)="signOuts = signOuts + 1">
          Se déconnecter
        </button>
      </shelfy-account-menu>
    </shelfy-nav-bar>
    <div #scroller><input /></div>
  `,
})
class Host {
  readonly links: NavLink[] = [
    { path: '/recipes', label: 'Recettes', activePaths: ['/menus'] },
    { path: '/pantry', label: 'Garde-manger' },
  ];
  readonly overlay = signal(false);
  searches = 0;
  signOuts = 0;
}

describe('NavBar', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }])],
    });
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement as HTMLElement);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const trigger = () => el.querySelector<HTMLButtonElement>('[aria-haspopup="menu"]')!;
    const menu = () => el.querySelector<HTMLElement>('[role="menu"]');
    const press = async (key: string, target: Element = document.body, init = {}) => {
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }),
      );
      await fixture.whenStable();
    };
    const openMenu = async () => {
      trigger().click();
      await fixture.whenStable();
    };
    return { fixture, host: fixture.componentInstance, el, trigger, menu, press, openMenu };
  }

  it('shows the brand, the logo and the links', async () => {
    const { el } = await setup();
    const home = el.querySelector('header > a')!;
    expect(home.textContent).toContain('Huby');
    expect(home.querySelector('img')).not.toBeNull();
    expect(el.querySelectorAll('nav a')).toHaveLength(2);
  });

  it('marks the link that owns the current address', async () => {
    const { el, fixture } = await setup();
    await TestBed.inject(Router).navigateByUrl('/menus/12?day=1');
    await fixture.whenStable();
    expect(el.querySelector('nav [aria-current="page"]')?.textContent).toContain('Recettes');
  });

  it('does not light a link for a lookalike address', () => {
    expect(isPathActive('/recipes-old', '/recipes')).toBe(false);
    expect(isPathActive('/recipes/3#top', '/recipes')).toBe(true);
    expect(isPathActive('/recipes', '/')).toBe(false);
  });

  it('opens the search with the button, Ctrl+K and the slash', async () => {
    const { host, el, press } = await setup();
    el.querySelector<HTMLButtonElement>('[aria-keyshortcuts]')!.click();
    await press('k', document.body, { ctrlKey: true });
    await press('/');
    expect(host.searches).toBe(3);
  });

  it('leaves the slash to a field being typed in', async () => {
    const { host, el, press } = await setup();
    await press('/', el.querySelector('input')!);
    expect(host.searches).toBe(0);
  });

  it('closes the menu on Escape, on a click outside and after a navigation', async () => {
    const { fixture, menu, openMenu, press } = await setup();
    await openMenu();
    expect(menu()?.textContent).toContain('@marie');
    await press('Escape');
    expect(menu()).toBeNull();

    await openMenu();
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await fixture.whenStable();
    expect(menu()).toBeNull();

    await openMenu();
    await TestBed.inject(Router).navigateByUrl('/pantry');
    await fixture.whenStable();
    expect(menu()).toBeNull();
  });

  it('closes the menu once a row is chosen, and gives the focus back to the avatar', async () => {
    const { host, fixture, menu, openMenu } = await setup();
    await openMenu();
    menu()!.querySelector<HTMLElement>('button')!.click();
    await fixture.whenStable();
    expect(host.signOuts).toBe(1);
    expect(menu()).toBeNull();
    expect(document.activeElement?.getAttribute('aria-haspopup')).toBe('menu');
  });

  it('closes the menu when the focus goes elsewhere', async () => {
    const { el, fixture, menu, openMenu } = await setup();
    await openMenu();
    menu()!.querySelector<HTMLElement>('button')!.focus();
    el.querySelector('input')!.focus();
    await fixture.whenStable();
    expect(menu()).toBeNull();
  });

  it('goes through the rows with the arrows', async () => {
    const { menu, openMenu, press } = await setup();
    await openMenu();
    await press('ArrowDown', menu()!);
    expect(document.activeElement?.textContent).toContain('Profil');
    await press('ArrowDown', menu()!);
    expect(document.activeElement?.textContent).toContain('Se déconnecter');
  });

  it('marks the row of the current page', async () => {
    const { menu, openMenu, fixture } = await setup();
    await TestBed.inject(Router).navigateByUrl('/profile?tab=1');
    await fixture.whenStable();
    await openMenu();
    const current = menu()!.querySelectorAll('[aria-current="page"]');
    expect([...current].map((row) => row.textContent)).toEqual([expect.stringContaining('Profil')]);
  });

  it('turns solid past the threshold when laid over the page', async () => {
    const { host, el, fixture } = await setup();
    const background = el.querySelector('header > span')!;
    expect(background.classList).not.toContain('opacity-0');
    host.overlay.set(true);
    await fixture.whenStable();
    expect(background.classList).toContain('opacity-0');
    const scroller = el.querySelector(':scope > div')!;
    scroller.scrollTop = 150;
    scroller.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();
    expect(background.classList).not.toContain('opacity-0');
  });
});
