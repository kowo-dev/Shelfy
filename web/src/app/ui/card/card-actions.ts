import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../icon/icon';
import { CardButton } from './card-button';
import { CardGrid } from './card-grid';

export type CardActionType = 'add' | 'added' | 'remove';

export interface CardAction {
  type: CardActionType;
  label: string;
}

export interface CardPage {
  link: string | readonly unknown[];
  label: string;
}

@Component({
  selector: 'shelfy-card-actions',
  imports: [CardButton, Icon, RouterLink],
  host: { '[class]': 'hostClass()', '[inert]': 'selecting()' },
  templateUrl: './card-actions.html',
})
export class CardActions {
  private readonly grid = inject(CardGrid, { optional: true });

  readonly action = input<CardAction | null>(null);
  readonly editLabel = input<string | null>(null);
  readonly page = input<CardPage | null>(null);
  readonly selectable = input(false);
  readonly selecting = input(false);

  readonly acted = output<void>();
  readonly edited = output<void>();

  protected readonly row = computed(() => this.grid?.size() === 'row');
  protected readonly added = computed(() => this.action()?.type === 'added');
  protected readonly state = computed(() => (this.selecting() ? 'hidden' : 'hover'));
  protected readonly hostClass = computed(() =>
    this.row()
      ? 'relative flex shrink-0 gap-2'
      : 'pointer-events-none absolute inset-x-0 top-0 aspect-2/3',
  );
  protected readonly cornerClass = computed(() => {
    if (this.row()) return '';
    return this.selectable()
      ? 'absolute right-14.5 bottom-2 touch:right-2'
      : 'absolute right-2 bottom-2';
  });
}
