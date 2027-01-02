import {
  afterNextRender,
  Component,
  computed,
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
import { LongPress } from '../long-press/long-press';
import { RatingValue } from '../rating-value/rating-value';
import { type CardAction, CardActions, type CardPage } from './card-actions';
import { CardButton } from './card-button';
import { CardGrid } from './card-grid';

export interface CardRating {
  value: number | null;
  community?: boolean;
}

@Component({
  selector: 'shelfy-card',
  imports: [CardActions, CardButton, Icon, LongPress, RatingValue, RouterLink],
  host: {
    class: 'group/card relative min-w-0',
    '[class]': 'hostClass()',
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
  protected readonly row = computed(() => this.grid?.size() === 'row');
  private readonly shrink = computed(() => (this.chosen() && !this.row() ? ' scale-96' : ''));
  protected readonly lift = computed(() => (this.row() ? '' : ' group-hover/card:-translate-y-1'));

  protected readonly areaClass =
    'cursor-pointer truncate text-left outline-none after:absolute after:inset-0 after:rounded-lg after:outline-offset-4 after:outline-focus focus-visible:after:outline-2';
  protected readonly hostClass = computed(() => {
    if (!this.row()) return 'block';
    const on = this.chosen() ? 'bg-fill' : 'hover:bg-fill-subtle';
    return `flex items-center gap-4 rounded-2xl p-2 transition-colors ${on}`;
  });
  protected readonly pictureClass = computed(() => {
    const ring = this.chosen() ? ' ring-2 ring-accent' : this.row() ? '' : ' ring-0';
    return `aspect-2/3 ${this.row() ? 'w-14 shrink-0 rounded-sm' : 'rounded-lg'}${ring}${this.shrink()}${this.lift()}`;
  });
  protected readonly overlayClass = computed(
    () =>
      `aspect-2/3 ${this.row() ? 'top-2 left-2 w-14' : 'inset-x-0 top-0'}${this.shrink()}${this.lift()}`,
  );
  protected readonly picture = linkedSignal(() => (this.masked() ? null : this.imageUrl()));

  private readonly area = viewChild<ElementRef<HTMLElement>>('area');

  protected toggle(): void {
    this.selected.set(!this.chosen());
  }

  protected startSelection(): void {
    this.selected.set(true);
    afterNextRender(() => this.area()?.nativeElement.focus({ preventScroll: true }), {
      injector: this.injector,
    });
  }
}
