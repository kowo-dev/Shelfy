import { Component, output } from '@angular/core';
import { Icon } from '../icon/icon';
import { hasOpenLayer } from '../shared/layers';

@Component({
  selector: 'shelfy-nav-search',
  imports: [Icon],
  host: { class: 'contents', '(document:keydown)': 'onKeydown($event)' },
  template: `
    <button
      type="button"
      class="flex h-11 cursor-pointer items-center gap-2.5 rounded-lg bg-button-secondary pr-2 pl-4 text-text-muted backdrop-blur-xl transition-[background-color,color] duration-base hover:bg-button-secondary-hover hover:text-text max-md:hidden lg:w-64"
      aria-keyshortcuts="Control+K Meta+K"
      (click)="opened.emit()"
    >
      <shelfy-icon name="search" size="lg" />
      <span class="flex-1 text-left text-base font-semibold max-lg:sr-only"><ng-content /></span>
      <kbd
        aria-hidden="true"
        class="inline-grid h-7 shrink-0 place-items-center rounded-sm bg-fill px-2 font-sans text-xs font-semibold tracking-[0.02em]"
        >{{ shortcut }}</kbd
      >
    </button>
  `,
})
export class NavSearch {
  readonly opened = output<void>();

  protected readonly shortcut = /Mac|iPhone|iPad/.test(globalThis.navigator?.platform ?? '')
    ? '⌘K'
    : 'Ctrl K';

  protected onKeydown(event: KeyboardEvent): void {
    if (hasOpenLayer()) return;
    const target = event.target as HTMLElement | null;
    const typing =
      !!target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
    const commandK = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k';
    if (commandK || (event.key === '/' && !typing)) {
      event.preventDefault();
      this.opened.emit();
    }
  }
}
