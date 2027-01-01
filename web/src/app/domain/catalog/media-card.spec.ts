import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { MediaSummary } from './media.model';
import { MediaCard } from './media-card';

const MEDIA: MediaSummary = {
  reference: { provider: 'igdb', type: 'game', externalId: '1942' },
  title: 'The Witcher 3',
  coverUrl: 'https://img.example/a.jpg',
  year: 2015,
  score: 9,
};
const PUBLIC_SCORE = '[aria-label="Community rating: 4.5 out of 5"]';

@Component({
  imports: [MediaCard],
  template: `
    <shelfy-media-card [media]="media" selectLabel="Select" [(selected)]="selected">
      <em cardDetail>detail</em>
    </shelfy-media-card>
  `,
})
class Host {
  readonly media = MEDIA;
  readonly selected = signal(false);
}

describe('MediaCard', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  function render(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(MediaCard);
    Object.entries({ media: MEDIA, ...inputs }).forEach(([name, value]) =>
      fixture.componentRef.setInput(name, value),
    );
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    return {
      card: fixture.componentInstance,
      find: (selector: string) => host.querySelector<HTMLElement>(selector),
      text: host.textContent,
    };
  }

  it('shows the cover, the title and the public score, without the year', () => {
    const { find, text } = render();
    expect(find('img')?.getAttribute('src')).toBe(MEDIA.coverUrl);
    expect(text).toContain('The Witcher 3');
    expect(text).not.toContain('2015');
    expect(find(PUBLIC_SCORE)).not.toBeNull();
  });

  it('works without a cover and a score', () => {
    const { find } = render({ media: { ...MEDIA, coverUrl: null, score: null } });
    expect(find('img')).toBeNull();
    expect(find('shelfy-rating-value')).toBeNull();
  });

  it('shows the given rating in place of the public one, and the description', () => {
    const { find, text } = render({ rating: { value: 3 }, description: 'Playing' });
    expect(find('[aria-label="3 out of 5"]')).not.toBeNull();
    expect(find(PUBLIC_SCORE)).toBeNull();
    expect(text).toContain('Playing');
  });

  it('reveals nothing about a masked media', () => {
    const { find, text } = render({ masked: true, description: 'Playing' });
    expect(text).toContain('Hidden content');
    expect(text).not.toContain('The Witcher 3');
    expect(text).not.toContain('Playing');
    expect(find('img, shelfy-rating-value')).toBeNull();
  });

  it('opens its page, and reports a press on its buttons', () => {
    const { card, find } = render({
      link: '/page',
      action: { type: 'add', label: 'Add it' },
      editLabel: 'Edit it',
    });
    let acted = 0;
    card.acted.subscribe(() => acted++);
    find('[aria-label="Add it"]')?.click();
    expect(acted).toBe(1);
    let edited = 0;
    card.edited.subscribe(() => edited++);
    find('[aria-label="Edit it"]')?.click();
    expect(edited).toBe(1);
    expect(find('a')?.getAttribute('href')).toBe('/page');
  });

  it('can be opened without a page', () => {
    const { card, find } = render({ openable: true });
    let opened = 0;
    card.opened.subscribe(() => opened++);
    find('button')?.click();
    expect(opened).toBe(1);
  });

  it('passes the selection and the added content on', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('em')).not.toBeNull();
    host.querySelector<HTMLElement>('[aria-label="Select"]')?.click();
    expect(fixture.componentInstance.selected()).toBe(true);
  });
});
