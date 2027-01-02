import { Component, computed, effect, inject, input, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { errorMessage } from '@core/api/error-message';
import { PagedList } from '@core/paged-list/paged-list';
import type { MediaSummary, MediaType } from '@domain/catalog';
import { CatalogApi, MediaCard, mediaPageLink } from '@domain/catalog';
import { LanguageService, TranslatePipe } from '@i18n';
import { Button } from '@ui/button/button';
import { CardGrid } from '@ui/card/card-grid';
import { EmptyState } from '@ui/empty-state/empty-state';
import { PageHero } from '@ui/page-hero/page-hero';
import { Reveal } from '@ui/reveal/reveal';
import { Searchbar } from '@ui/searchbar/searchbar';
import { Spinner } from '@ui/spinner/spinner';
import { Tabs } from '@ui/tabs/tabs';
import { debounceTime, map, Subject } from 'rxjs';
import { SEARCH_TYPES, toSearchType } from './search-type';

class SearchUnavailable extends Error {}

@Component({
  selector: 'shelfy-search',
  templateUrl: './search.html',
  imports: [
    Button,
    CardGrid,
    MediaCard,
    PageHero,
    Reveal,
    TranslatePipe,
    Spinner,
    EmptyState,
    Searchbar,
    Tabs,
  ],
})
export class Search {
  private readonly catalogApi = inject(CatalogApi);
  private readonly language = inject(LanguageService);
  private readonly router = inject(Router);

  readonly query = input<string>();
  readonly type = input('movie', { transform: toSearchType });

  protected readonly mediaPageLink = mediaPageLink;

  protected readonly results = new PagedList<MediaSummary>(
    ({ reference: { provider, type, externalId } }) => `${provider}:${type}:${externalId}`,
  );

  protected readonly unavailable = computed(
    () => this.results.error() instanceof SearchUnavailable,
  );
  protected readonly failure = computed(() =>
    this.unavailable() ? 'pages.search.unavailable.title' : errorMessage(this.results.error()),
  );

  protected readonly searchTypes = computed(() =>
    SEARCH_TYPES.map((type) => ({
      id: type,
      label: this.language.translate(`common.mediaTypes.${type}`),
    })),
  );

  protected readonly typeLabel = computed(() =>
    this.language.translate(`common.mediaTypes.${this.type()}`),
  );

  private readonly searchedQuery = computed(() => this.query()?.trim());
  private readonly typedQuery = new Subject<string>();

  constructor() {
    effect((onCleanup) => {
      const query = this.searchedQuery();
      const type = this.type();
      if (!query) return;
      untracked(() => this.search(query, type));
      onCleanup(() => this.results.clear());
    });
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

  private search(query: string, type: MediaType): void {
    this.results.loadFirstPage((page) =>
      this.catalogApi.search(query, type, page + 1).pipe(
        map((found) => {
          if (found.unavailableProviders.length) throw new SearchUnavailable();
          return found;
        }),
      ),
    );
  }

  private changeQuery(query: string): void {
    void this.router.navigate([], {
      queryParams: { query: query || null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
