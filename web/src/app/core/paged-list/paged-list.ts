import { signal } from '@angular/core';
import type { Observable, Subscription } from 'rxjs';

export interface LoadedPage<T> {
  items: readonly T[];
  hasNextPage: boolean;
}

export type LoadPage<T> = (page: number) => Observable<LoadedPage<T>>;

export type PagedListStatus = 'idle' | 'loadingFirstPage' | 'loadingNextPage' | 'ready' | 'failed';

export class PagedList<T> {
  private readonly loadedItems = signal<readonly T[]>([]);
  private readonly currentStatus = signal<PagedListStatus>('idle');
  private readonly nextPageExists = signal(false);
  private readonly lastError = signal<unknown>(null);

  private readonly knownKeys = new Set<string>();
  private loadPage: LoadPage<T> | null = null;
  private pageToLoad = 0;
  private request: Subscription | undefined;

  readonly items = this.loadedItems.asReadonly();
  readonly status = this.currentStatus.asReadonly();
  readonly hasNextPage = this.nextPageExists.asReadonly();
  readonly error = this.lastError.asReadonly();

  constructor(private readonly getItemKey: (item: T) => string) {}

  loadFirstPage(loadPage: LoadPage<T>): void {
    this.clear();
    this.loadPage = loadPage;
    this.load();
  }

  loadNextPage(): void {
    if (this.status() === 'ready' && this.hasNextPage()) this.load();
  }

  retryFailedPage(): void {
    if (this.status() === 'failed') this.load();
  }

  clear(): void {
    this.request?.unsubscribe();
    this.knownKeys.clear();
    this.loadPage = null;
    this.pageToLoad = 0;
    this.loadedItems.set([]);
    this.nextPageExists.set(false);
    this.lastError.set(null);
    this.currentStatus.set('idle');
  }

  private load(): void {
    this.lastError.set(null);
    this.currentStatus.set(this.pageToLoad === 0 ? 'loadingFirstPage' : 'loadingNextPage');
    this.request = this.loadPage?.(this.pageToLoad).subscribe({
      next: (page) => this.append(page),
      error: (error: unknown) => {
        this.lastError.set(error);
        this.currentStatus.set('failed');
      },
    });
  }

  private append({ items, hasNextPage }: LoadedPage<T>): void {
    const newItems = items.filter((item) => this.isNew(item));
    this.loadedItems.update((current) => [...current, ...newItems]);
    this.nextPageExists.set(hasNextPage);
    this.pageToLoad++;
    this.currentStatus.set('ready');
  }

  private isNew(item: T): boolean {
    const key = this.getItemKey(item);
    if (this.knownKeys.has(key)) return false;
    this.knownKeys.add(key);
    return true;
  }
}
