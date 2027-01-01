import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LongPress } from './long-press';

@Component({
  imports: [LongPress],
  template: `
    <div [shelfyLongPress]="enabled()" (longPressed)="presses.set(presses() + 1)">
      <button type="button" (click)="clicks.set(clicks() + 1)">Press</button>
    </div>
  `,
})
class Host {
  readonly enabled = signal(true);
  readonly presses = signal(0);
  readonly clicks = signal(0);
}

describe('LongPress', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function create() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button');
    const send = (type: string, pointerType = 'touch', clientY = 0) => {
      const event = new MouseEvent(type, { clientY, bubbles: true, cancelable: true });
      button?.dispatchEvent(Object.assign(event, { pointerType }));
      return event;
    };
    return { fixture, host: fixture.componentInstance, button, send };
  }

  it('reports a finger that stays down', () => {
    const { host, send } = create();
    send('pointerdown');
    vi.advanceTimersByTime(400);
    expect(host.presses()).toBe(0);
    vi.advanceTimersByTime(100);
    expect(host.presses()).toBe(1);
  });

  it('ignores a scroll, a short press and a mouse', () => {
    const { host, send } = create();
    send('pointerdown');
    send('pointermove', 'touch', 40);
    vi.advanceTimersByTime(600);
    send('pointerdown');
    send('pointerup');
    vi.advanceTimersByTime(600);
    send('pointerdown', 'mouse');
    vi.advanceTimersByTime(600);
    expect(host.presses()).toBe(0);
  });

  it('swallows the click of its release, not the next one', () => {
    const { host, button, send } = create();
    send('pointerdown');
    vi.advanceTimersByTime(600);
    send('pointerup');
    button?.click();
    expect(host.clicks()).toBe(0);
    button?.click();
    expect(host.clicks()).toBe(1);
  });

  it('keeps the menu of the browser for a mouse, or when it is off', () => {
    const { fixture, host, send } = create();
    expect(send('contextmenu').defaultPrevented).toBe(true);
    expect(send('contextmenu', 'mouse').defaultPrevented).toBe(false);
    host.enabled.set(false);
    fixture.detectChanges();
    expect(send('contextmenu').defaultPrevented).toBe(false);
    send('pointerdown');
    vi.advanceTimersByTime(600);
    expect(host.presses()).toBe(0);
  });
});
