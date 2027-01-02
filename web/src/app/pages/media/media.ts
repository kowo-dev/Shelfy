import { Component, computed, effect, inject, input, linkedSignal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { ApiError } from '@core/api/api-error';
import { errorMessage } from '@core/api/error-message';
import { CatalogApi, toMediaPage } from '@domain/catalog';
import { LanguageService, PageTitle, TranslatePipe } from '@i18n';
import { Backdrop } from '@ui/backdrop/backdrop';
import { Button } from '@ui/button/button';
import { ButtonLink } from '@ui/button/button-link';
import { EmptyState } from '@ui/empty-state/empty-state';
import { Icon } from '@ui/icon/icon';
import { RatingValue } from '@ui/rating-value/rating-value';
import { Spinner } from '@ui/spinner/spinner';
import { factsOf } from './media-facts';

const GENRES_SHOWN = 3;
const MISSING_STATUSES = [400, 404];

@Component({
  selector: 'shelfy-media',
  templateUrl: './media.html',
  imports: [Backdrop, Button, ButtonLink, EmptyState, Icon, RatingValue, Spinner, TranslatePipe],
})
export class Media {
  private readonly catalogApi = inject(CatalogApi);
  private readonly language = inject(LanguageService);
  private readonly pageTitle = inject(PageTitle);
  private readonly router = inject(Router);

  readonly type = input.required<string>();
  readonly id = input.required<string>();

  protected readonly errorMessage = errorMessage;

  private readonly page = computed(() => toMediaPage(this.type(), this.id()));

  protected readonly detail = rxResource({
    params: () => this.page() ?? undefined,
    stream: ({ params }) => this.catalogApi.detail(params.type, params.externalId),
  });

  protected readonly media = computed(() =>
    this.detail.hasValue() ? this.detail.value() : undefined,
  );
  protected readonly missing = computed(() => {
    const error = this.detail.error();
    return !this.page() || (error instanceof ApiError && MISSING_STATUSES.includes(error.status));
  });

  protected readonly cover = linkedSignal(() => this.media()?.coverUrl ?? null);
  protected readonly movie = computed(() => {
    const media = this.media();
    return media?.kind === 'movie' ? media : null;
  });
  private readonly runtime = computed(() => {
    const total = this.movie()?.runtime;
    if (!total) return null;
    const hours = Math.floor(total / 60);
    const minutes = total % 60;
    if (!hours) return this.language.translate('pages.media.runtime.minutes', { minutes });
    if (!minutes) return this.language.translate('pages.media.runtime.hours', { hours });
    return this.language.translate('pages.media.runtime.hoursAndMinutes', { hours, minutes });
  });

  protected readonly summary = computed(() => {
    const media = this.media();
    if (!media) return [];
    return [
      this.language.translate(`pages.media.types.${media.kind}`),
      media.year?.toString(),
      ...media.genres.slice(0, GENRES_SHOWN),
      this.runtime(),
      media.isAdult && this.language.translate('pages.media.adult'),
    ].filter(Boolean);
  });
  protected readonly facts = computed(() => {
    const media = this.media();
    return media ? factsOf(media, this.language.current()) : [];
  });

  constructor() {
    effect(() => {
      const title = this.media()?.title;
      if (title) this.pageTitle.show(title);
    });
    effect(() => {
      if (this.missing()) {
        void this.router.navigateByUrl('/not-found', { skipLocationChange: true });
      }
    });
  }
}
