import {
  afterRenderEffect,
  Component,
  type ElementRef,
  input,
  model,
  viewChild,
} from '@angular/core';
import { TranslatePipe } from '@i18n';
import { Icon } from '../icon/icon';

@Component({
  selector: 'shelfy-searchbar',
  imports: [Icon, TranslatePipe],
  host: { class: 'block min-w-0' },
  template: `
    <div
      class="flex h-13 items-center gap-2.5 rounded-2xl bg-control px-4 text-text-subtle transition-[background-color,box-shadow] duration-base focus-within:bg-control-hover focus-within:text-text focus-within:shadow-focus hover:bg-control-hover"
    >
      <shelfy-icon name="search" size="lg" />
      <input
        #control
        type="search"
        enterkeyhint="search"
        autocomplete="off"
        class="h-full min-w-0 flex-1 appearance-none bg-transparent text-base text-text caret-accent outline-none placeholder:text-text-subtle [&::-webkit-search-cancel-button]:hidden"
        [value]="value()"
        [placeholder]="label()"
        [attr.aria-label]="label()"
        (input)="value.set(control.value)"
      />
      @if (value()) {
        <button
          type="button"
          class="-mr-2.5 grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-text-muted transition-colors hover:text-text focus-visible:-outline-offset-2"
          [attr.aria-label]="'common.actions.clear' | translate"
          (click)="clear()"
        >
          <shelfy-icon name="close" size="sm" />
        </button>
      }
    </div>
  `,
})
export class Searchbar {
  readonly label = input.required<string>();
  readonly focused = input(false);
  readonly value = model('');

  private readonly control = viewChild.required<ElementRef<HTMLInputElement>>('control');

  constructor() {
    afterRenderEffect(() => {
      if (this.focused()) this.control().nativeElement.focus();
    });
  }

  protected clear(): void {
    this.value.set('');
    this.control().nativeElement.focus();
  }
}
