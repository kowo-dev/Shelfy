import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Reveal } from './reveal';

@Component({
  imports: [Reveal],
  template: `<div (shelfyReveal)="count.set(count() + 1)"></div>`,
})
class Host {
  readonly count = signal(0);
}

describe('Reveal', () => {
  const observe = vi.fn();
  const disconnect = vi.fn();
  let notify: (visible: boolean) => void;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        readonly observe = observe;
        readonly disconnect = disconnect;

        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          notify = (isIntersecting) => callback([{ isIntersecting }]);
        }
      },
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  async function create() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return fixture;
  }

  it('tells once that its element is visible', async () => {
    const fixture = await create();
    const { componentInstance } = fixture;
    expect(observe).toHaveBeenCalledWith(
      (fixture.nativeElement as HTMLElement).querySelector('div'),
    );
    notify(false);
    expect(componentInstance.count()).toBe(0);
    notify(true);
    expect(componentInstance.count()).toBe(1);
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('stops watching when it is removed', async () => {
    const fixture = await create();
    fixture.destroy();
    expect(disconnect).toHaveBeenCalledOnce();
  });
});
