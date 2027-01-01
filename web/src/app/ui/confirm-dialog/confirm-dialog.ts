import {
  Component,
  DestroyRef,
  effect,
  inject,
  linkedSignal,
  signal,
  untracked,
} from '@angular/core';
import { TranslatePipe } from '@i18n';
import { Button } from '../button/button';
import { Dialog } from '../dialog/dialog';
import { ConfirmService } from './confirm-service';

@Component({
  selector: 'shelfy-confirm-dialog',
  imports: [Button, Dialog, TranslatePipe],
  template: `
    <shelfy-dialog
      [open]="confirm.message() !== null"
      [heading]="confirm.options().title ?? ('common.confirmation.title' | translate)"
      (closed)="confirm.dismiss()"
    >
      <p class="text-text-muted">{{ text() }}</p>
      @if (confirm.options().url; as url) {
        <p
          class="rounded-2xl bg-control px-4 py-3 text-base font-semibold break-all text-text select-all"
        >
          {{ url }}
        </p>
      }

      <div dialogFooter class="contents">
        <shelfy-button type="button" variant="secondary" (click)="confirm.answer(false)">
          {{ confirm.options().cancelLabel ?? ('common.actions.cancel' | translate) }}
        </shelfy-button>
        <shelfy-button
          type="button"
          [variant]="confirm.options().destructive ? 'danger' : 'primary'"
          [disabled]="remaining() > 0"
          (click)="confirm.answer(true)"
        >
          {{ confirm.options().confirmLabel ?? ('common.actions.confirm' | translate) }}
          @if (remaining() > 0) {
            <span class="tabular-nums">({{ remaining() }})</span>
          }
        </shelfy-button>
      </div>
    </shelfy-dialog>
  `,
})
export class ConfirmDialog {
  protected readonly confirm = inject(ConfirmService);
  protected readonly text = linkedSignal<string | null, string>({
    source: this.confirm.message,
    computation: (message, previous) => message ?? previous?.value ?? '',
  });
  readonly remaining = signal(0);
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    effect(() => {
      const open = this.confirm.message() !== null;
      const delay = this.confirm.options().delaySeconds ?? 0;
      untracked(() => (open ? this.start(delay) : this.stop()));
    });
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  private start(seconds: number): void {
    this.stop();
    this.remaining.set(seconds);
    if (seconds <= 0) return;
    this.timer = setInterval(() => {
      this.remaining.update((left) => left - 1);
      if (this.remaining() <= 0) this.stop();
    }, 1000);
  }

  private stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }
}
