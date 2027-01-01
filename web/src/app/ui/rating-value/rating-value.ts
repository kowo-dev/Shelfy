import { booleanAttribute, Component, computed, inject, input } from '@angular/core';
import { LanguageService, TranslatePipe } from '@i18n';
import { Icon } from '../icon/icon';

const RATING_MAX = 5;
const BANDS: readonly [below: number, color: string][] = [
  [2.5, 'var(--color-rating-low)'],
  [3.5, 'var(--color-rating-mid)'],
  [4.5, 'var(--color-rating-good)'],
];

function ratingColor(rating: number): string {
  return BANDS.find(([below]) => rating < below)?.[1] ?? 'var(--color-rating-high)';
}

@Component({
  selector: 'shelfy-rating-value',
  imports: [Icon, TranslatePipe],
  host: { class: 'inline-flex shrink-0 items-center gap-1.5' },
  template: `
    @if (value()) {
      <span
        role="img"
        class="inline-flex items-center gap-1 font-sans font-bold tabular-nums"
        [style.color]="color()"
        [class.text-text-muted]="community()"
        [attr.aria-label]="name()"
      >
        <shelfy-icon
          [name]="community() ? 'community' : 'star'"
          [size]="community() ? 'md' : 'sm'"
          [active]="true"
        />
        {{ text() }}
      </span>
    } @else {
      <span
        role="img"
        class="font-normal text-text-subtle"
        [attr.aria-label]="'common.labels.noRating' | translate"
        >–</span
      >
    }
  `,
})
export class RatingValue {
  private readonly language = inject(LanguageService);

  readonly value = input.required<number | null>();
  readonly community = input(false, { transform: booleanAttribute });

  protected readonly text = computed(() =>
    new Intl.NumberFormat(this.language.current(), { maximumFractionDigits: 1 }).format(
      this.value() ?? 0,
    ),
  );
  protected readonly name = computed(() =>
    this.language.translate(
      this.community() ? 'common.labels.communityRating' : 'common.labels.rating',
      { rating: this.text(), max: RATING_MAX },
    ),
  );
  protected readonly color = computed(() =>
    this.community() ? null : ratingColor(this.value() ?? 0),
  );
}
