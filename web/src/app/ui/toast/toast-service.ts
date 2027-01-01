import { Service, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastAction {
  label: string;
  run: () => void;
}

export interface ToastMedia {
  title: string;
  imageUrl: string | null;
}

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration: number;
  action?: ToastAction;
  media?: ToastMedia;
}

const MAX_VISIBLE_TOASTS = 3;
const isTransient = (type: ToastType): boolean => type === 'success' || type === 'info';

@Service()
export class ToastService {
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();

  readonly toasts = signal<Toast[]>([]);

  success(message: string, duration = 3000, action?: ToastAction, media?: ToastMedia): void {
    this.add('success', message, duration, action, media);
  }

  error(message: string, duration = 5000): void {
    this.add('error', message, duration);
  }

  info(message: string, duration = 3000): void {
    this.add('info', message, duration);
  }

  warning(message: string, duration = 4000, action?: ToastAction): void {
    this.add('warning', message, duration, action);
  }

  act(id: string): void {
    const toast = this.toasts().find((t) => t.id === id);
    this.dismiss(id);
    toast?.action?.run();
  }

  pause(): void {
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
  }

  resume(): void {
    this.pause();
    for (const toast of this.toasts()) this.startTimer(toast);
  }

  dismiss(id: string): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  private add(
    type: ToastType,
    message: string,
    duration: number,
    action?: ToastAction,
    media?: ToastMedia,
  ): void {
    for (const toast of this.toasts()) {
      if (toast.message === message || (isTransient(type) && isTransient(toast.type))) {
        this.dismiss(toast.id);
      }
    }
    const id = crypto.randomUUID();
    let evicted: Toast | undefined;
    const added: Toast = { id, type, message, duration, action, media };
    this.toasts.update((list) => {
      const next = [...list, added];
      if (next.length > MAX_VISIBLE_TOASTS) {
        evicted = next[0];
        return next.slice(1);
      }
      return next;
    });
    if (evicted) {
      clearTimeout(this.timers.get(evicted.id));
      this.timers.delete(evicted.id);
    }
    this.startTimer(added);
  }

  private startTimer({ id, duration }: Toast): void {
    if (duration <= 0) return;
    this.timers.set(
      id,
      setTimeout(() => this.dismiss(id), duration),
    );
  }
}
