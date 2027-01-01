import {
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  effect,
  type ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { TranslatePipe } from '@i18n';
import { keepFocusInside } from '@util/focus-trap';
import { closeLayer, isTopLayer, openLayer, showOnTop } from '../shared/layers';

export type DialogLayout = 'sheet' | 'panel' | 'wide' | 'palette';
export type DialogSize = 'sm' | 'md' | 'lg';

const OVERLAY_LAYOUTS: Record<DialogLayout, string> = {
  sheet: 'sm:items-center sm:p-4',
  panel: 'sm:items-center sm:p-6',
  wide: 'sm:items-center sm:p-4',
  palette: 'sm:items-start sm:px-6 sm:pt-[12dvh]',
};

const PANEL_LAYOUTS: Record<DialogLayout, string> = {
  sheet: 'max-h-[90dvh] p-6 max-sm:pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:max-h-[85dvh]',
  panel: 'h-dvh sm:h-[min(86dvh,880px)] sm:max-w-[min(74rem,calc(100vw-3rem))]',
  wide: 'h-dvh sm:h-[min(94dvh,1080px)] sm:max-w-[min(100rem,calc(100vw-2rem))]',
  palette: 'h-dvh sm:h-auto sm:max-h-[min(80dvh,820px)] sm:max-w-[min(56rem,calc(100vw-3rem))]',
};

const SHEET_SIZES: Record<DialogSize, string> = {
  sm: 'sm:max-w-100',
  md: 'sm:max-w-120',
  lg: 'sm:max-w-6xl',
};

@Component({
  selector: 'shelfy-dialog',
  imports: [TranslatePipe],
  host: {
    '(document:keydown.escape)': 'onEscape($event)',
  },
  template: `
    @if (open()) {
      <div
        #overlay
        popover="manual"
        class="fixed inset-0 z-100 popover-reset flex size-full items-end justify-center [&.shelfy-leave]:pointer-events-none"
        [class]="overlayClass()"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="heading() || label() || null"
        animate.leave="shelfy-leave animate-leave"
      >
        <button
          type="button"
          class="absolute inset-0 animate-overlay-in cursor-default bg-overlay-scrim backdrop-blur-sm in-[.shelfy-leave]:animate-overlay-out"
          [attr.aria-label]="'common.actions.close' | translate"
          tabindex="-1"
          (click)="requestClose()"
        ></button>

        <div
          #panel
          tabindex="-1"
          class="relative flex w-full flex-col overflow-hidden bg-surface-raised shadow-dialog transition-[max-width,border-radius] duration-base outline-none max-sm:animate-sheet-in max-sm:rounded-t-sheet max-sm:in-[.shelfy-leave]:animate-sheet-out sm:animate-pop-in sm:rounded-sheet sm:in-[.shelfy-leave]:animate-window-out"
          [class]="panelClass()"
          (keydown)="onPanelKeydown($event)"
          [style.view-transition-name]="viewTransitionName()"
        >
          @if (layout() !== 'sheet') {
            <ng-content select="[dialogPanel]" />
          } @else {
            @if (heading() && !hideHeader()) {
              <h2 class="line-clamp-3 shrink-0 pb-4.5 heading-window text-balance">
                {{ heading() }}
              </h2>
            }

            <div
              class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain text-base leading-[1.6]"
            >
              <ng-content />
            </div>

            <div class="mt-6 grid shrink-0 auto-cols-fr grid-flow-col gap-2 empty:hidden">
              <ng-content select="[dialogFooter]" />
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class Dialog {
  readonly open = input(false);
  readonly heading = input('');
  readonly label = input('');
  readonly hideHeader = input(false);
  readonly size = input<DialogSize>('md');
  readonly layout = input<DialogLayout>('sheet');
  readonly dismissible = input(true);
  readonly viewTransitionName = input<string | null>(null);
  readonly closed = output<void>();

  protected readonly overlayClass = computed(() => OVERLAY_LAYOUTS[this.layout()]);
  protected readonly panelClass = computed(() =>
    this.layout() === 'sheet'
      ? `${PANEL_LAYOUTS.sheet} ${SHEET_SIZES[this.size()]}`
      : PANEL_LAYOUTS[this.layout()],
  );

  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly overlay = viewChild<ElementRef<HTMLElement>>('overlay');
  private returnFocus: HTMLElement | null = null;

  constructor() {
    afterRenderEffect(() => {
      const el = this.overlay()?.nativeElement;
      if (el) showOnTop(el);
    });
    effect(() => {
      if (!this.open()) return this.leave();
      openLayer(this);
      this.returnFocus = document.activeElement as HTMLElement | null;
      setTimeout(() => {
        const panel = this.panel()?.nativeElement;
        if (panel && !panel.contains(document.activeElement)) panel.focus({ preventScroll: true });
      });
    });
    inject(DestroyRef).onDestroy(() => this.leave());
  }

  requestClose(): void {
    if (this.open() && this.dismissible()) this.closed.emit();
  }

  protected onPanelKeydown(event: KeyboardEvent): void {
    const panel = this.panel()?.nativeElement;
    if (panel) keepFocusInside(event, panel);
  }

  protected onEscape(event: Event): void {
    if (event.defaultPrevented || !isTopLayer(this)) return;
    event.preventDefault();
    this.requestClose();
  }

  private leave(): void {
    closeLayer(this);
    this.returnFocus?.focus?.({ preventScroll: true });
    this.returnFocus = null;
  }
}
