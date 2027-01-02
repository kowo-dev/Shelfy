import {
  Component,
  computed,
  type ElementRef,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import type { FormValueControl, ValidationError } from '@angular/forms/signals';
import { TranslatePipe, type TranslationKey } from '@i18n';
import { Icon } from '../icon/icon';

const ERROR_TEXTS: Record<string, TranslationKey> = {
  required: 'common.fields.required',
  email: 'common.fields.invalidEmail',
};

let nextId = 0;

@Component({
  selector: 'shelfy-text-field',
  imports: [Icon, TranslatePipe],
  host: { class: 'flex flex-col gap-2' },
  template: `
    <label [for]="id" class="text-sm font-semibold text-text-muted">{{ label() }}</label>
    <div class="relative">
      <input
        #control
        [id]="id"
        [type]="visible() ? 'text' : type()"
        [name]="name()"
        [value]="value()"
        [disabled]="disabled()"
        [autocomplete]="autocomplete()"
        [attr.aria-required]="required() || null"
        [attr.aria-invalid]="error() ? true : null"
        [attr.aria-describedby]="error() ? id + '-error' : null"
        class="h-13 w-full rounded-2xl bg-control px-4 text-base text-text caret-accent transition-[background-color,box-shadow] duration-base outline-none hover:bg-control-hover focus:bg-control-hover focus:shadow-focus disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:inset-ring-2 aria-invalid:inset-ring-danger-fg"
        [class.pr-13]="type() === 'password'"
        (input)="value.set(control.value)"
        (blur)="touch.emit()"
      />
      @if (type() === 'password') {
        <button
          type="button"
          class="absolute inset-y-1.5 right-1.5 grid w-10 place-items-center rounded-lg text-text-muted transition-colors hover:text-text focus-visible:-outline-offset-2"
          [attr.aria-label]="'common.actions.showPassword' | translate"
          [attr.aria-pressed]="visible()"
          (click)="visible.set(!visible())"
        >
          <shelfy-icon [name]="visible() ? 'eye' : 'eyeClosed'" size="lg" />
        </button>
      }
    </div>
    @if (error(); as text) {
      <p [id]="id + '-error'" class="text-xs text-danger-fg">{{ text | translate }}</p>
    }
  `,
})
export class TextField implements FormValueControl<string> {
  readonly label = input.required<string>();
  readonly type = input<'text' | 'email' | 'password'>('text');
  readonly autocomplete = input<AutoFill>('');

  readonly value = model('');
  readonly name = input('');
  readonly disabled = input(false);
  readonly required = input(false);
  readonly touched = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly touch = output<void>();

  protected readonly id = `shelfy-text-field-${nextId++}`;
  protected readonly visible = signal(false);
  protected readonly error = computed(() => {
    const [first] = this.errors();
    if (!first || !this.touched()) return null;
    return ERROR_TEXTS[first.kind] ?? 'common.fields.invalid';
  });

  private readonly control = viewChild.required<ElementRef<HTMLInputElement>>('control');

  focus(options?: FocusOptions): void {
    this.control().nativeElement.focus(options);
  }
}
