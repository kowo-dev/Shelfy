import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Segmented } from './segmented';

@Component({
  imports: [Segmented],
  template: `<shelfy-segmented label="Size" [options]="options" [(value)]="size" />`,
})
class HostComponent {
  readonly options = [
    { id: 'small', label: 'Small' },
    { id: 'large', label: 'Large' },
  ] as const;
  readonly size = signal<'small' | 'large'>('small');
}

describe('Segmented', () => {
  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const radios = [...element.querySelectorAll('input')];
    return { fixture, host: fixture.componentInstance, element, radios };
  }

  it('is a named group with one choice', async () => {
    const { element, radios } = await setup();
    expect(element.querySelector('[role=radiogroup]')?.getAttribute('aria-label')).toBe('Size');
    expect(radios.map(({ labels }) => labels?.[0]?.textContent.trim())).toEqual(['Small', 'Large']);
    expect(radios.map(({ checked }) => checked)).toEqual([true, false]);
  });

  it('gives the option pressed', async () => {
    const { host, radios } = await setup();
    radios[1]!.click();
    expect(host.size()).toBe('large');
  });

  it('follows its value', async () => {
    const { fixture, host, radios } = await setup();
    host.size.set('large');
    await fixture.whenStable();
    expect(radios.map(({ checked }) => checked)).toEqual([false, true]);
  });
});
