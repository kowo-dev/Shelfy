import { Component, computed, input, model, output } from '@angular/core';
import { TranslatePipe } from '@i18n';
import { Card, type CardRating } from '@ui/card/card';
import type { CardAction, CardPage } from '@ui/card/card-actions';
import type { MediaSummary } from './media.model';

@Component({
  selector: 'shelfy-media-card',
  imports: [Card, TranslatePipe],
  template: `
    <shelfy-card
      [heading]="masked() ? ('common.labels.hiddenContent' | translate) : media().title"
      [description]="masked() ? '' : description()"
      [imageUrl]="media().coverUrl"
      [rating]="shownRating()"
      [rank]="rank()"
      [masked]="masked()"
      [link]="link()"
      [openable]="openable()"
      [action]="action()"
      [editLabel]="editLabel()"
      [page]="page()"
      [selectLabel]="selectLabel()"
      [selecting]="selecting()"
      [(selected)]="selected"
      (opened)="opened.emit()"
      (acted)="acted.emit()"
      (edited)="edited.emit()"
    >
      <ng-content select="[cardDetail]" ngProjectAs="[cardDetail]" />
    </shelfy-card>
  `,
  host: { class: 'block min-w-0' },
})
export class MediaCard {
  readonly media = input.required<MediaSummary>();
  readonly description = input('');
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

  protected readonly shownRating = computed<CardRating | null>(() => {
    if (this.masked()) return null;
    const { score } = this.media();
    return this.rating() ?? (score === null ? null : { value: score / 2, community: true });
  });
}
