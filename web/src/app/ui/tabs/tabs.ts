import {
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  type ElementRef,
  inject,
  input,
  model,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { nextFocusIndex } from '@util/keyboard-navigation';

export interface Tab<T extends string = string> {
  id: T;
  label: string;
}

const NEIGHBOUR_WIDTH = 32;
const FADE_THRESHOLD = 4;

@Component({
  selector: 'shelfy-tabs',
  templateUrl: './tabs.html',
  host: { class: 'block max-w-full min-w-0' },
})
export class Tabs<T extends string> {
  readonly label = input.required<string>();
  readonly panelId = input.required<string>();
  readonly tabs = input.required<readonly Tab<T>[]>();
  readonly value = model.required<T>();

  protected readonly current = computed(() =>
    this.tabs().findIndex(({ id }) => id === this.value()),
  );

  private readonly strip = viewChild.required<ElementRef<HTMLElement>>('strip');
  private readonly tabButtons = viewChildren<ElementRef<HTMLElement>>('tabButton');
  private readonly hiddenBefore = signal(false);
  private readonly hiddenAfter = signal(false);

  protected readonly fade = computed(() => {
    const before = this.hiddenBefore();
    const after = this.hiddenAfter();
    if (!before && !after) return null;
    return `linear-gradient(90deg, ${before ? 'transparent' : '#000'}, #000 2rem, #000 calc(100% - 2rem), ${after ? 'transparent' : '#000'})`;
  });

  constructor() {
    const resized = new ResizeObserver(() => this.updateFade());
    inject(DestroyRef).onDestroy(() => resized.disconnect());

    afterRenderEffect(() => {
      resized.disconnect();
      resized.observe(this.strip().nativeElement);
      for (const { nativeElement } of this.tabButtons()) resized.observe(nativeElement);
      this.reveal();
    });
  }

  protected updateFade(): void {
    const { scrollLeft, clientWidth, scrollWidth } = this.strip().nativeElement;
    this.hiddenBefore.set(scrollLeft > FADE_THRESHOLD);
    this.hiddenAfter.set(scrollLeft + clientWidth < scrollWidth - FADE_THRESHOLD);
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    const target = nextFocusIndex(event.key, index, this.tabs().length, 'horizontal');
    const tab = target === null ? undefined : this.tabs()[target];
    if (target === null || !tab) return;
    event.preventDefault();
    this.value.set(tab.id);
    this.tabButtons()[target]?.nativeElement.focus();
  }

  private reveal(): void {
    const tab = this.tabButtons()[this.current()]?.nativeElement;
    if (!tab) return;
    const strip = this.strip().nativeElement;
    const start = tab.offsetLeft - NEIGHBOUR_WIDTH;
    const end = tab.offsetLeft + tab.offsetWidth + NEIGHBOUR_WIDTH - strip.clientWidth;
    if (strip.scrollLeft > start) strip.scrollLeft = start;
    else if (strip.scrollLeft < end) strip.scrollLeft = end;
  }
}
