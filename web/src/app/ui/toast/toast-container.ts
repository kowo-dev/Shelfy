import {
  afterRenderEffect,
  Component,
  effect,
  type ElementRef,
  inject,
  type OnDestroy,
  signal,
  viewChild,
} from '@angular/core';
import { TranslatePipe } from '@i18n';
import { Icon, type IconName } from '../icon/icon';
import { hasOpenLayer, showOnTop } from '../shared/layers';
import { type Toast, ToastService } from './toast-service';

const EXIT_ANIMATION_MS = 240;

const STATUS_ICONS: Record<Toast['type'], { name: IconName; color: string }> = {
  success: { name: 'checkCircle', color: 'text-success' },
  error: { name: 'errorCircle', color: 'text-danger-fg' },
  warning: { name: 'warningTriangle', color: 'text-warning' },
  info: { name: 'info', color: 'text-text-muted' },
};

interface DisplayToast extends Toast {
  closing: boolean;
}

@Component({
  selector: 'shelfy-toast-container',
  imports: [Icon, TranslatePipe],
  template: `
    <div
      #region
      popover="manual"
      aria-live="polite"
      aria-atomic="false"
      class="pointer-events-none fixed inset-x-0 top-auto bottom-6 z-200 popover-reset flex w-full flex-col items-center gap-2 max-md:bottom-(--bottom-nav-clearance)"
      (pointerenter)="toastService.pause()"
      (pointerleave)="toastService.resume()"
      (focusin)="toastService.pause()"
      (focusout)="toastService.resume()"
    >
      @for (toast of displayToasts(); track toast.id) {
        <div
          [attr.role]="toast.type === 'error' ? 'alert' : 'status'"
          class="pointer-events-auto flex min-h-14 w-[calc(100%-2rem)] max-w-md items-center gap-3 rounded-2xl bg-surface-3/95 p-2 text-text shadow-float inset-shadow-edge backdrop-blur-xl md:w-auto md:min-w-80"
          [class.animate-toast-in]="!toast.closing"
          [class.animate-toast-out]="toast.closing"
          [class.absolute]="toast.closing"
        >
          @if (toast.media; as media) {
            <span class="h-12.5 w-8.5 shrink-0 overflow-hidden rounded-sm bg-surface-3">
              @if (media.imageUrl) {
                <img [src]="media.imageUrl" alt="" class="size-full object-cover" />
              }
            </span>
          } @else {
            <shelfy-icon
              [name]="statusIcon(toast).name"
              [class]="statusIcon(toast).color"
              size="22"
              [active]="true"
              class="ml-2 shrink-0"
            />
          }
          <span class="min-w-0 flex-1 pr-1.5 text-base leading-tight font-semibold">
            <span class="line-clamp-2">{{ toast.message }}</span>
            @if (toast.media; as media) {
              <small class="mt-0.5 block truncate text-sm font-medium text-text-muted">{{
                media.title
              }}</small>
            }
          </span>
          @if (toast.action; as action) {
            <button
              type="button"
              class="h-10 shrink-0 cursor-pointer rounded-md bg-control-hover px-3.5 text-sm font-bold text-text transition-colors hover:bg-selected"
              (click)="toastService.act(toast.id)"
            >
              {{ action.label }}
            </button>
          }
          <button
            type="button"
            class="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-text-subtle transition-colors hover:bg-control hover:text-text"
            [attr.aria-label]="'common.actions.dismissNotification' | translate"
            (click)="dismiss(toast.id)"
          >
            <shelfy-icon name="close" size="sm" />
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastContainer implements OnDestroy {
  protected readonly toastService = inject(ToastService);
  protected readonly displayToasts = signal<DisplayToast[]>([]);

  private readonly exitTimers = new Map<string, ReturnType<typeof setTimeout>>();

  private readonly region = viewChild.required<ElementRef<HTMLElement>>('region');
  private shown: number | null = null;

  constructor() {
    afterRenderEffect(() => {
      const count = this.displayToasts().length;
      const region = this.region().nativeElement;
      if (this.shown === null || (count > this.shown && hasOpenLayer())) showOnTop(region);
      this.shown = count;
    });

    effect(() => {
      const current = this.toastService.toasts();
      const currentIds = new Set(current.map((t) => t.id));

      this.displayToasts.update((list) => {
        const existingIds = new Set(list.map((t) => t.id));
        const added: DisplayToast[] = current
          .filter((t) => !existingIds.has(t.id))
          .map((t) => ({ ...t, closing: false }));
        const kept = list.map((t) =>
          !currentIds.has(t.id) && !t.closing ? { ...t, closing: true } : t,
        );
        return [...kept, ...added];
      });

      for (const toast of this.displayToasts()) {
        if (toast.closing && !this.exitTimers.has(toast.id)) {
          const timer = setTimeout(() => {
            this.displayToasts.update((list) => list.filter((t) => t.id !== toast.id));
            this.exitTimers.delete(toast.id);
          }, EXIT_ANIMATION_MS);
          this.exitTimers.set(toast.id, timer);
        }
      }
    });
  }

  ngOnDestroy(): void {
    for (const timer of this.exitTimers.values()) {
      clearTimeout(timer);
    }
  }

  dismiss(id: string): void {
    this.toastService.dismiss(id);
    this.toastService.resume();
  }

  statusIcon(toast: Toast): { name: IconName; color: string } {
    return STATUS_ICONS[toast.type];
  }
}
