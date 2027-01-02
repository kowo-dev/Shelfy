import { Component, computed, input } from '@angular/core';
import { spinnerClasses } from '../spinner/spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

export type ButtonSize = 'md' | 'sm';

export interface ButtonClassOptions {
  variant: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  iconOnly?: boolean;
  extraClass?: string;
}

const BUTTON_BASE =
  'duration-base active:duration-fast inline-flex cursor-pointer items-center justify-center gap-2 leading-none font-medium whitespace-nowrap select-none transition-[color,background-color,opacity,filter,box-shadow,scale,translate] active:scale-press disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 aria-busy:cursor-progress **:pointer-events-none [&_shelfy-icon]:self-center';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'satin raise font-semibold text-on-brand',
  secondary:
    'bg-button-secondary text-text backdrop-blur-xl hover:bg-button-secondary-hover aria-expanded:bg-button-secondary-hover aria-pressed:bg-selected aria-[pressed=false]:bg-control aria-[pressed=false]:text-text-muted aria-[pressed=false]:hover:bg-control-hover aria-[pressed=false]:hover:text-text',
  danger: 'bg-danger-soft font-semibold text-danger-fg hover:bg-danger/25',
  ghost: 'hover:bg-fill',
};

export function buttonClasses(options: ButtonClassOptions): string {
  const { variant, size = 'md', block, iconOnly, extraClass } = options;
  const sm = size === 'sm';
  return [
    BUTTON_BASE,
    sm ? 'rounded-lg' : 'rounded-2xl',
    BUTTON_VARIANTS[variant],
    iconOnly ? (sm ? 'size-11' : 'size-13') : sm ? 'h-11 px-4 text-base' : 'h-13 px-5.5 text-base',
    block ? 'w-full' : '',
    extraClass ?? '',
  ]
    .filter(Boolean)
    .join(' ');
}

@Component({
  selector: 'shelfy-button',
  styles: [
    `
      :host {
        display: contents;
      }
    `,
  ],
  template: `
    <button
      [type]="type()"
      [disabled]="disabled() || loading()"
      [attr.aria-busy]="loading() ? 'true' : null"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-expanded]="ariaExpanded()"
      [attr.aria-pressed]="ariaPressed()"
      [attr.aria-controls]="ariaControls()"
      [attr.aria-haspopup]="ariaHaspopup()"
      [class]="classes()"
    >
      @if (loading()) {
        <span [class]="spinner" aria-hidden="true"></span>
      }
      @if (!loading() || !iconOnly()) {
        <ng-content />
      }
    </button>
  `,
})
export class Button {
  readonly variant = input<ButtonVariant>('secondary');
  readonly size = input<ButtonSize>('md');
  readonly loading = input(false);
  readonly disabled = input(false);
  readonly block = input(false);
  readonly iconOnly = input(false);
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly extraClass = input('');
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly ariaExpanded = input<boolean | null>(null, { alias: 'aria-expanded' });
  readonly ariaPressed = input<boolean | null>(null, { alias: 'aria-pressed' });
  readonly ariaControls = input<string | null>(null, { alias: 'aria-controls' });
  readonly ariaHaspopup = input<'menu' | 'listbox' | 'dialog' | null>(null, {
    alias: 'aria-haspopup',
  });

  protected readonly spinner = spinnerClasses('sm');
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
