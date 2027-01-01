import { computed, Directive, input } from '@angular/core';

export type CardGridSize = 'md' | 'lg' | 'row';

const GRIDS: Record<CardGridSize, string> = {
  md: 'gap-x-4 gap-y-8 max-sm:grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] sm:gap-x-6 sm:gap-y-11',
  lg: 'gap-x-6 gap-y-12 max-sm:grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(18rem,1fr))]',
  row: '-mx-2 gap-x-8 gap-y-1 lg:grid-cols-2',
};

@Directive({ selector: '[shelfyCardGrid]', host: { '[class]': 'classes()' } })
export class CardGrid {
  readonly size = input<CardGridSize>('md', { alias: 'shelfyCardGrid' });
  protected readonly classes = computed(() => `grid ${GRIDS[this.size()]}`);
}
