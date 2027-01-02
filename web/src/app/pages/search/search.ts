import { Component, computed, inject, input } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { errorMessage } from '@core/api/error-message';
import type { MediaType } from '@domain/catalog';
import { CatalogApi, MediaCard } from '@domain/catalog';
import { LanguageService, TranslatePipe } from '@i18n';
import { CardGrid } from '@ui/card/card-grid';
import { EmptyState } from '@ui/empty-state/empty-state';
import { PageHero } from '@ui/page-hero/page-hero';
import { Searchbar } from '@ui/searchbar/searchbar';
import { Segmented } from '@ui/segmented/segmented';
import { Spinner } from '@ui/spinner/spinner';
import { debounceTime, Subject } from 'rxjs';
import { SEARCH_TYPES, toSearchType } from './search-type';

@Component({
  selector: 'shelfy-search',
  templateUrl: './search.html',
  imports: [
    CardGrid,
    MediaCard,
    PageHero,
    TranslatePipe,
    Spinner,
    EmptyState,
    Searchbar,
    Segmented,
  ],
})
export class Search {
  private readonly catalogApi = inject(CatalogApi);
  private readonly language = inject(LanguageService);
  private readonly router = inject(Router);

  readonly query = input<string>();
  readonly type = input('movie', { transform: toSearchType });

  protected readonly errorMessage = errorMessage;

  protected readonly search = rxResource({
    params: () => {
      const query = this.query()?.trim();
      return query ? { query, type: this.type() } : undefined;
    },
    stream: ({ params }) => this.catalogApi.search(params.query, params.type, 1),
  });

  protected readonly searchTypes = computed(() =>
    SEARCH_TYPES.map((type) => ({
      id: type,
      label: this.language.translate(`common.mediaTypes.${type}`),
    })),
  );

  private readonly typedQuery = new Subject<string>();

  constructor() {
    this.typedQuery
      .pipe(debounceTime(300), takeUntilDestroyed())
      .subscribe((query) => this.changeQuery(query));
  }

  protected changeType(type: MediaType): void {
    void this.router.navigate([], {
      queryParams: { type },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected onQueryTyped(query: string): void {
    this.typedQuery.next(query);
  }

  private changeQuery(query: string): void {
    void this.router.navigate([], {
      queryParams: { query: query || null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
