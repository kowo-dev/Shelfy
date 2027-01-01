import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@i18n';

export interface Crumb {
  label: string;
  link?: string | readonly unknown[];
  query?: Record<string, string>;
}

@Component({
  selector: 'shelfy-breadcrumb',
  imports: [RouterLink, TranslatePipe],
  host: { class: 'block min-w-0' },
  template: `
    <nav
      [attr.aria-label]="'common.labels.breadcrumb' | translate"
      class="text-sm font-medium text-text-muted"
    >
      <ol class="flex min-w-0 items-center gap-1.5">
        @for (crumb of items(); track $index) {
          <li class="flex min-w-0 items-center gap-1.5">
            @if (!$first) {
              <span class="shrink-0 text-text-subtle" aria-hidden="true">›</span>
            }
            @if (crumb.link && !$last) {
              <a
                [routerLink]="crumb.link"
                [queryParams]="crumb.query"
                class="block truncate rounded-xs underline-offset-3 transition-colors duration-fast hover:text-text hover:underline"
                >{{ crumb.label }}</a
              >
            } @else {
              <span class="truncate" [attr.aria-current]="$last ? 'page' : null">{{
                crumb.label
              }}</span>
            }
          </li>
        }
      </ol>
    </nav>
  `,
})
export class Breadcrumb {
  readonly trail = input<readonly Crumb[]>([]);
  readonly current = input('');

  protected readonly items = computed<readonly Crumb[]>(() => {
    const trail = this.trail();
    const last = trail.at(-1);
    if (!this.current() || (last && !last.link)) return trail;
    return [...trail, { label: this.current() }];
  });
}
