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

export interface SegmentedOption<T extends string = string> {
  id: T;
  label: string;
}

const NEIGHBOUR_WIDTH = 32;

let nextId = 0;

@Component({
  selector: 'shelfy-segmented',
  host: { class: 'inline-flex max-w-full' },
  template: `
    <div
      #strip
      role="radiogroup"
      class="relative scrollbar-none inline-flex h-13 max-w-full items-stretch overflow-x-auto rounded-2xl bg-control p-1"
      [attr.aria-label]="label()"
    >
      @if (thumb(); as place) {
        <span
          aria-hidden="true"
          class="pointer-events-none absolute inset-y-1 rounded-[calc(var(--radius-2xl)-0.25rem)] bg-selected shadow-chip"
          [class]="animated() ? 'transition-[left,width] duration-slow' : ''"
          [style.left.px]="place.left"
          [style.width.px]="place.width"
        ></span>
      }
      @for (option of options(); track option.id) {
        <label
          #segment
          class="relative flex shrink-0 cursor-pointer items-center rounded-[calc(var(--radius-2xl)-0.25rem)] px-4 text-base font-semibold whitespace-nowrap text-text-muted -outline-offset-2 outline-focus transition-colors duration-base hover:text-text has-checked:text-text has-focus-visible:outline-2"
        >
          <input
            type="radio"
            class="sr-only"
            [name]="name"
            [value]="option.id"
            [checked]="option.id === value()"
            (change)="value.set(option.id)"
          />
          {{ option.label }}
        </label>
      }
    </div>
  `,
})
export class Segmented<T extends string> {
  readonly label = input.required<string>();
  readonly options = input.required<readonly SegmentedOption<T>[]>();
  readonly value = model.required<T>();

  protected readonly name = `shelfy-segmented-${nextId++}`;
  protected readonly thumb = signal<{ left: number; width: number } | null>(null);
  protected readonly animated = signal(false);

  private readonly strip = viewChild.required<ElementRef<HTMLElement>>('strip');
  private readonly segments = viewChildren<ElementRef<HTMLElement>>('segment');
  private readonly current = computed(() => {
    const index = this.options().findIndex(({ id }) => id === this.value());
    return this.segments()[index]?.nativeElement;
  });

  constructor() {
    const resized = new ResizeObserver(() => this.placeThumb());
    inject(DestroyRef).onDestroy(() => resized.disconnect());

    afterRenderEffect(() => {
      resized.disconnect();
      for (const { nativeElement } of this.segments()) resized.observe(nativeElement);
      this.placeThumb();
      this.reveal();
    });
  }

  private placeThumb(): void {
    const segment = this.current();
    this.thumb.set(segment ? { left: segment.offsetLeft, width: segment.offsetWidth } : null);
    if (segment) requestAnimationFrame(() => this.animated.set(true));
  }

  private reveal(): void {
    const segment = this.current();
    if (!segment) return;
    const strip = this.strip().nativeElement;
    const start = segment.offsetLeft - NEIGHBOUR_WIDTH;
    const end = segment.offsetLeft + segment.offsetWidth + NEIGHBOUR_WIDTH - strip.clientWidth;
    if (strip.scrollLeft > start) strip.scrollLeft = start;
    else if (strip.scrollLeft < end) strip.scrollLeft = end;
  }
}
