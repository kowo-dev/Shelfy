import { computed, Directive, input } from '@angular/core';
import { buttonClasses, type ButtonSize, type ButtonVariant } from './button';

@Directive({
  selector: 'a[shelfyButtonLink]',
  host: {
    '[class]': 'classes()',
  },
})
export class ButtonLink {
  readonly variant = input<ButtonVariant>('secondary');
  readonly size = input<ButtonSize>('md');
  readonly block = input(false);
  readonly iconOnly = input(false);
  readonly extraClass = input('');

  protected readonly classes = computed(() =>
    buttonClasses({
      variant: this.variant(),
      size: this.size(),
      block: this.block(),
      iconOnly: this.iconOnly(),
      extraClass: this.extraClass(),
    }),
  );
}
