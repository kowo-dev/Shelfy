import { Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { removeQuery } from '@util/url';
import { filter, map } from 'rxjs';
import { Icon, type IconName } from '../icon/icon';
import { isPathActive } from '../nav-bar/nav-link';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'a[shelfyAccountMenuItem], button[shelfyAccountMenuItem]',
  imports: [Icon],
  host: {
    role: 'menuitem',
    class:
      'group/item text-text/90 hover:text-text hover:bg-fill-subtle flex h-13 w-full cursor-pointer items-center gap-3.5 rounded-2xl px-3.5 text-left text-base font-semibold whitespace-nowrap transition-[color,background-color] duration-base focus-visible:-outline-offset-2',
    '[class]': "active() ? 'bg-selected text-text' : ''",
    '[attr.aria-current]': "active() ? 'page' : null",
  },
  template: `
    @if (icon(); as name) {
      <shelfy-icon
        [name]="name"
        size="md"
        [active]="active()"
        class="transition-colors group-hover/item:text-text"
        [class]="active() ? 'text-text' : 'text-text-muted'"
      />
    }
    <span class="min-w-0 flex-1 truncate"><ng-content /></span>
    @if (meta() !== null) {
      <span class="text-sm font-semibold text-brand tabular-nums">{{ meta() }}</span>
    }
  `,
})
export class AccountMenuItem {
  private readonly router = inject(Router);
  private readonly link = inject(RouterLink, { self: true, optional: true });

  readonly icon = input<IconName | null>(null);
  readonly meta = input<string | number | null>(null);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );
  protected readonly active = computed(() => {
    const url = this.url();
    const target = this.link?.urlTree;
    return !!target && isPathActive(url, removeQuery(this.router.serializeUrl(target)));
  });
}
