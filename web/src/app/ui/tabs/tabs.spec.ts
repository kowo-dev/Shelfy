import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Tabs } from './tabs';

@Component({
  imports: [Tabs],
  template: `<shelfy-tabs label="Type" panelId="panel" [tabs]="tabs" [(value)]="type" />`,
})
class Host {
  readonly tabs = [
    { id: 'movie', label: 'Movies' },
    { id: 'anime', label: 'Anime' },
    { id: 'game', label: 'Games' },
  ] as const;
  readonly type = signal<'movie' | 'anime' | 'game'>('movie');
}

describe('Tabs', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const tabs = [...element.querySelectorAll<HTMLButtonElement>('[role=tab]')];
    const read = (name: string) => tabs.map((tab) => tab.getAttribute(name));
    return { fixture, host: fixture.componentInstance, element, tabs, read };
  }

  it('is a named group that controls its panel', async () => {
    const { element, tabs, read } = await setup();
    expect(element.querySelector('[role=tablist]')?.getAttribute('aria-label')).toBe('Type');
    expect(tabs.map((tab) => tab.textContent.trim())).toEqual(['Movies', 'Anime', 'Games']);
    expect(read('aria-controls')).toEqual(['panel', 'panel', 'panel']);
  });

  it('gives the tab pressed, and only that one takes the focus', async () => {
    const { fixture, host, tabs, read } = await setup();
    tabs[1]?.click();
    await fixture.whenStable();
    expect(host.type()).toBe('anime');
    expect(read('aria-selected')).toEqual(['false', 'true', 'false']);
    expect(read('tabindex')).toEqual(['-1', '0', '-1']);
  });

  it('moves with the arrow keys', async () => {
    const { fixture, host, element, tabs } = await setup();
    document.body.append(element);
    tabs[0]?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    await fixture.whenStable();
    expect(host.type()).toBe('game');
    expect(document.activeElement).toBe(tabs[2]);
    element.remove();
  });
});
