import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Searchbar } from './searchbar';

@Component({
  imports: [Searchbar],
  template: `<shelfy-searchbar label="Search" [focused]="focused()" [(value)]="text" />`,
})
class HostComponent {
  readonly text = signal('');
  readonly focused = signal(false);
}

describe('Searchbar', () => {
  async function setup(text = '') {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.text.set(text);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    const field = element.querySelector('input')!;
    return { fixture, host: fixture.componentInstance, element, field };
  }

  it('gives what is typed', async () => {
    const { host, field } = await setup();
    expect(field.getAttribute('aria-label')).toBe('Search');
    field.value = 'zelda';
    field.dispatchEvent(new Event('input'));
    expect(host.text()).toBe('zelda');
  });

  it('is cleared by its button, which only shows with a text', async () => {
    const { fixture, host, element, field } = await setup('zelda');
    element.querySelector('button')!.click();
    await fixture.whenStable();
    expect(host.text()).toBe('');
    expect(field.value).toBe('');
    expect(document.activeElement).toBe(field);
    expect(element.querySelector('button')).toBeNull();
  });

  it('takes the focus when asked', async () => {
    const { fixture, host, field } = await setup();
    expect(document.activeElement).not.toBe(field);
    host.focused.set(true);
    await fixture.whenStable();
    expect(document.activeElement).toBe(field);
  });
});
