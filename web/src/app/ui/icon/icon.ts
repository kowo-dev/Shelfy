import { Component, computed, input, ViewEncapsulation } from '@angular/core';
import { NG_ICON_DIRECTIVES } from '@ng-icons/core';
import type { IconName } from './icon-registry';

export type { IconName };

export type IconSize = 'sm' | 'md' | 'lg' | 'xl' | (string & {});

const SIZES: Record<string, string> = { sm: '16', md: '18', lg: '20', xl: '24' };

@Component({
  selector: 'shelfy-icon',
  encapsulation: ViewEncapsulation.None,
  imports: [NG_ICON_DIRECTIVES],
  host: {
    class: 'shelfy-icon',
    'aria-hidden': 'true',
    '[style.--shelfy-icon-size]': 'pixels()',
    '[attr.data-active]': 'active() ? true : null',
  },
  template: `<ng-icon [name]="resolvedName()" />`,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input<IconSize>('md');
  readonly active = input(false);

  protected readonly pixels = computed(() => `${SIZES[this.size()] ?? this.size()}px`);
  protected readonly resolvedName = computed(() =>
    this.active() ? `${this.name()}Active` : this.name(),
  );
}
