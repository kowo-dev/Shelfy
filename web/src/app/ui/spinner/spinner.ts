import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@i18n';

export type SpinnerSize = 'sm' | 'md' | 'lg';

const SIZES: Record<SpinnerSize, string> = { sm: 'size-3.5', md: 'size-4', lg: 'size-5' };

export function spinnerClasses(size: SpinnerSize): string {
  return `block rounded-full border-2 border-current border-t-transparent animate-spin motion-reduce:animate-[spin_1.6s_linear_infinite] ${SIZES[size]}`;
}

@Component({
  selector: 'shelfy-spinner',
  imports: [TranslatePipe],
  template: `
    <span
      [class]="classes()"
      [attr.aria-label]="label() || ('common.labels.loading' | translate)"
      role="status"
    ></span>
  `,
})
export class Spinner {
  readonly label = input('');
  readonly size = input<SpinnerSize>('md');

  protected readonly classes = computed(() => spinnerClasses(this.size()));
}
