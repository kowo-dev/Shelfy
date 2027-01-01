import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast-service';

describe('ToastService', () => {
  it('runs a toast action once and closes the toast', () => {
    const service = new ToastService();
    const run = vi.fn();
    service.success('Removed', 5000, { label: 'Undo', run });
    const [toast] = service.toasts();

    service.act(toast!.id);
    service.act(toast!.id);

    expect(run).toHaveBeenCalledTimes(1);
    expect(service.toasts()).toEqual([]);
  });

  it('keeps the messages while paused, then gives them their whole time again', () => {
    vi.useFakeTimers();
    const service = TestBed.inject(ToastService);
    service.info('Read me', 1000);
    service.pause();
    vi.advanceTimersByTime(5000);
    expect(service.toasts()).toHaveLength(1);

    service.resume();
    vi.advanceTimersByTime(999);
    expect(service.toasts()).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(service.toasts()).toHaveLength(0);
    vi.useRealTimers();
  });
});
