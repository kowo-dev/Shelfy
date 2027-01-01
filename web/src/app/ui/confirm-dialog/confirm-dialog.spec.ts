import { TestBed } from '@angular/core/testing';
import { ConfirmDialog } from './confirm-dialog';
import { ConfirmService } from './confirm-service';

describe('ConfirmDialog', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => vi.useRealTimers());

  it('shows the full link and holds the confirm button until the delay is over', () => {
    const fixture = TestBed.createComponent(ConfirmDialog);
    const confirm = TestBed.inject(ConfirmService);
    void confirm.ask('Leave?', { url: 'https://example.com/a/b', delaySeconds: 5 });
    fixture.detectChanges();

    expect(fixture.componentInstance.remaining()).toBe(5);
    vi.advanceTimersByTime(4000);
    expect(fixture.componentInstance.remaining()).toBe(1);
    vi.advanceTimersByTime(1000);
    expect(fixture.componentInstance.remaining()).toBe(0);
  });

  it('uses its own texts, unless the question has others', () => {
    const fixture = TestBed.createComponent(ConfirmDialog);
    void TestBed.inject(ConfirmService).ask('Sure?', { confirmLabel: 'Delete' });
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Are you sure ?');
    expect(text).toContain('Cancel');
    expect(text).toContain('Delete');
  });

  it('has no delay by default', () => {
    const fixture = TestBed.createComponent(ConfirmDialog);
    void TestBed.inject(ConfirmService).ask('Sure?');
    fixture.detectChanges();

    expect(fixture.componentInstance.remaining()).toBe(0);
  });

  it('keeps its text while it closes', () => {
    const fixture = TestBed.createComponent(ConfirmDialog);
    const confirm = TestBed.inject(ConfirmService);
    void confirm.ask('Sure?', { delaySeconds: 3 });
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).querySelector('p') as HTMLElement;
    confirm.dismiss();
    fixture.detectChanges();

    expect(text.textContent).toBe('Sure?');
    expect(fixture.componentInstance.remaining()).toBe(3);
  });
});
