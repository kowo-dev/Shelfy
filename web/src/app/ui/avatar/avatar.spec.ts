import { TestBed } from '@angular/core/testing';
import { Avatar } from './avatar';

describe('Avatar', () => {
  function setup(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(Avatar);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('shows the initials, whatever the spaces around the name', () => {
    const { el } = setup({ displayName: '  marie  dupont martin ' });
    expect(el.textContent?.trim()).toBe('MD');
    expect(el.getAttribute('role')).toBe('img');
  });

  it('falls back to the initials when the picture does not load', () => {
    const { fixture, el } = setup({ displayName: 'Marie Dupont', avatarUrl: 'gone.jpg' });
    el.querySelector('img')!.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(el.querySelector('img')).toBeNull();
    expect(el.textContent?.trim()).toBe('MD');
  });

  it('is skipped by screen readers when decorative', () => {
    const { el } = setup({ displayName: 'Marie', decorative: true });
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.hasAttribute('role')).toBe(false);
  });
});
