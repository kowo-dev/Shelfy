import { Component, computed, input } from '@angular/core';

export type EmptyStateLayout = 'center' | 'start' | 'page';

const LAYOUTS: Record<EmptyStateLayout, string> = {
  center: 'items-center px-5 py-16 text-center',
  start: 'items-start py-16',
  page: 'min-h-page items-center justify-center px-5 text-center',
};

@Component({
  selector: 'shelfy-empty-state',
  host: { class: 'block' },
  template: `
    <div class="flex animate-rise-in flex-col" [class]="layoutClass()">
      @if (heading(); as text) {
        <h2 class="text-balance" [class]="titleClass()">{{ text }}</h2>
      }
      @if (description(); as text) {
        <p class="mt-2 max-w-md text-base text-text-muted">{{ text }}</p>
      }
      <div class="mt-6 flex flex-wrap gap-2.5 empty:hidden"><ng-content /></div>
    </div>
  `,
})
export class EmptyState {
  readonly heading = input<string | null>(null);
  readonly description = input<string | null>(null);
  readonly layout = input<EmptyStateLayout>('center');

  protected readonly layoutClass = computed(() => LAYOUTS[this.layout()]);
  protected readonly titleClass = computed(() =>
    this.layout() === 'center' ? 'heading-section' : 'heading-window',
  );
}
