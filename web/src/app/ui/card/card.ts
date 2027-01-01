import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  type ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  model,
  output,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../icon/icon';
import { RatingValue } from '../rating-value/rating-value';
import { type CardAction, CardActions, type CardPage } from './card-actions';
import { CardButton } from './card-button';
import { CardGrid } from './card-grid';

export interface CardRating {
  value: number | null;
  community?: boolean;
}

const LONG_PRESS_MS = 450;

@Component({
  selector: 'shelfy-card',
  imports: [CardActions, CardButton, Icon, RatingValue, RouterLink],
  host: {
    class: 'group/card relative min-w-0',
    '[class]': 'hostClass()',
    '(pointerdown)': 'startPress($event)',
    '(pointerup)': 'stopPress()',
    '(pointercancel)': 'stopPress()',
    '(pointermove)': 'movePress($event)',
    '(contextmenu)': 'onContextMenu($event)',
  },
  templateUrl: './card.html',
})
export class Card {
  private readonly injector = inject(Injector);
  private readonly grid = inject(CardGrid, { optional: true });

  readonly heading = input.required<string>();
  readonly description = input('');
  readonly imageUrl = input<string | null>(null);
  readonly rating = input<CardRating | null>(null);
  readonly rank = input<number | null>(null);
  readonly masked = input(false);
  readonly link = input<string | readonly unknown[] | null>(null);
  readonly openable = input(false);
  readonly action = input<CardAction | null>(null);
  readonly editLabel = input<string | null>(null);
  readonly page = input<CardPage | null>(null);
  readonly selectLabel = input<string | null>(null);
  readonly selecting = input(false);
  readonly selected = model(false);

  readonly opened = output<void>();
  readonly acted = output<void>();
  readonly edited = output<void>();

  protected readonly chosen = computed(() => this.selecting() && this.selected());
  private readonly shrink = computed(() => (this.chosen() && !this.row() ? ' scale-96' : ''));

  protected readonly row = computed(() => this.grid?.size() === 'row');
  protected readonly areaClass =
    'cursor-pointer truncate text-left outline-none after:absolute after:inset-0 after:rounded-lg after:outline-offset-4 after:outline-brand-ink focus-visible:after:outline-2';
  protected readonly hostClass = computed(() => {
    const press = this.selectLabel() ? ' touch:select-none touch:[-webkit-touch-callout:none]' : '';
    if (!this.row()) return 'block' + press;
    const on = this.chosen() ? 'bg-fill' : 'hover:bg-fill-subtle';
    return `flex items-center gap-4 rounded-2xl p-2 transition-colors ${on}${press}`;
  });
  protected readonly pictureClass = computed(() => {
    const ring = this.chosen() ? ' ring-2 ring-accent' : this.row() ? '' : ' ring-0';
    return `aspect-2/3 ${this.row() ? 'w-14 shrink-0 rounded-sm' : 'rounded-lg'}${ring}${this.shrink()}`;
  });
  protected readonly overlayClass = computed(
    () => `aspect-2/3 ${this.row() ? 'top-2 left-2 w-14' : 'inset-x-0 top-0'}${this.shrink()}`,
  );
  protected readonly picture = linkedSignal(() => (this.masked() ? null : this.imageUrl()));

  private readonly area = viewChild<ElementRef<HTMLElement>>('area');
  private timer: ReturnType<typeof setTimeout> | null = null;
  private origin = { x: 0, y: 0 };
  private held = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stopPress());
  }

  protected toggle(): void {
    if (this.held) this.held = false;
    else this.selected.update((on) => !on);
  }

  protected startSelection(): void {
    this.selected.set(true);
    afterNextRender(() => this.area()?.nativeElement.focus({ preventScroll: true }), {
      injector: this.injector,
    });
  }

  protected startPress(event: PointerEvent): void {
    this.held = false;
    if (!this.selectLabel() || this.selecting() || event.pointerType === 'mouse') return;
    this.stopPress();
    this.origin = { x: event.clientX, y: event.clientY };
    this.timer = setTimeout(() => {
      this.held = true;
      navigator.vibrate?.(8);
      this.selected.set(true);
    }, LONG_PRESS_MS);
  }

  protected movePress(event: PointerEvent): void {
    const { x, y } = this.origin;
    if (Math.hypot(event.clientX - x, event.clientY - y) > 8) this.stopPress();
  }

  protected stopPress(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  protected onContextMenu(event: Event): void {
    if (this.selectLabel() && (event as PointerEvent).pointerType !== 'mouse')
      event.preventDefault();
  }
}
