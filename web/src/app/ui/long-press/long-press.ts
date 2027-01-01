import { DestroyRef, Directive, ElementRef, inject, input, output } from '@angular/core';

const DELAY_MS = 450;
const MOVE_LIMIT_PX = 8;
const VIBRATION_MS = 8;

@Directive({
  selector: '[shelfyLongPress]',
  host: {
    '[class]': "enabled() ? 'touch:select-none touch:[-webkit-touch-callout:none]' : ''",
    '(pointerdown)': 'start($event)',
    '(pointermove)': 'cancelIfMoved($event)',
    '(pointerup)': 'cancel()',
    '(pointercancel)': 'cancel()',
    '(contextmenu)': 'blockMenu($event)',
  },
})
export class LongPress {
  readonly enabled = input.required<boolean>({ alias: 'shelfyLongPress' });
  readonly longPressed = output<void>();

  private timer: ReturnType<typeof setTimeout> | undefined;
  private origin = { x: 0, y: 0 };
  private ignoreNextClick = false;

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    element.addEventListener('click', (event) => this.filterClick(event), { capture: true });
    inject(DestroyRef).onDestroy(() => this.cancel());
  }

  protected start(event: PointerEvent): void {
    this.cancel();
    this.ignoreNextClick = false;
    if (!this.enabled() || event.pointerType === 'mouse') return;
    this.origin = { x: event.clientX, y: event.clientY };
    this.timer = setTimeout(() => {
      this.ignoreNextClick = true;
      navigator.vibrate?.(VIBRATION_MS);
      this.longPressed.emit();
    }, DELAY_MS);
  }

  protected cancelIfMoved(event: PointerEvent): void {
    const distance = Math.hypot(event.clientX - this.origin.x, event.clientY - this.origin.y);
    if (distance > MOVE_LIMIT_PX) this.cancel();
  }

  protected cancel(): void {
    clearTimeout(this.timer);
  }

  protected blockMenu(event: Event): void {
    if (this.enabled() && (event as PointerEvent).pointerType !== 'mouse') event.preventDefault();
  }

  private filterClick(event: Event): void {
    if (!this.ignoreNextClick) return;
    this.ignoreNextClick = false;
    event.preventDefault();
    event.stopPropagation();
  }
}
