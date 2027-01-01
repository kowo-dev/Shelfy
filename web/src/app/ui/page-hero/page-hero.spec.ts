import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Crumb } from '../breadcrumb/breadcrumb';
import { PageHero } from './page-hero';

@Component({
  imports: [PageHero],
  template: `
    <shelfy-page-hero
      heading="Stock"
      [breadcrumb]="breadcrumb()"
      [description]="description()"
      [imageUrl]="imageUrl()"
    >
      <button heroActions type="button">Ajouter</button>
    </shelfy-page-hero>
  `,
})
class HostComponent {
  readonly breadcrumb = signal<readonly Crumb[] | null>(null);
  readonly description = signal<string | null>(null);
  readonly imageUrl = signal<string | null>(null);
}

describe('PageHero', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('shows the heading, then the description and the picture when they are given', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    const el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Stock');
    expect(el.querySelector('nav, p, img')).toBeNull();

    fixture.componentInstance.description.set('Tout ce que vous avez');
    fixture.componentInstance.imageUrl.set('/kitchen.jpg');
    await fixture.whenStable();
    expect(el.querySelector('p')?.textContent).toBe('Tout ce que vous avez');
    expect(el.querySelector('img')?.getAttribute('src')).toBe('/kitchen.jpg');
    expect(el.querySelector('img')?.getAttribute('alt')).toBe('');
  });

  it('ends the breadcrumb with the heading and keeps the reading order', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    const el = fixture.nativeElement as HTMLElement;
    fixture.componentInstance.breadcrumb.set([{ label: 'Accueil', link: '/' }]);
    await fixture.whenStable();
    expect(el.querySelector('nav a')?.textContent).toBe('Accueil');
    expect(el.querySelector('nav [aria-current="page"]')?.textContent?.trim()).toBe('Stock');
    const order = [...el.querySelectorAll('nav, h1, button')].map((node) => node.tagName);
    expect(order).toEqual(['NAV', 'H1', 'BUTTON']);
  });
});
