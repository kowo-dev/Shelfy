import { TestBed } from '@angular/core/testing';

import { Dialog } from './dialog';

describe('Dialog', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dialog],
    }).compileComponents();
  });

  function createComponent(open = true) {
    const fixture = TestBed.createComponent(Dialog);
    fixture.componentRef.setInput('open', open);
    fixture.componentRef.setInput('heading', 'My dialog');
    fixture.detectChanges();
    return fixture;
  }

  it('does not render when closed', () => {
    const fixture = createComponent(false);
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="dialog"]')).toBeNull();
  });

  it('renders the title when open', () => {
    const fixture = createComponent(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('My dialog');
  });

  it('hides the header when hideHeader is true', () => {
    const fixture = createComponent(true);
    fixture.componentRef.setInput('hideHeader', true);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('My dialog');
  });

  function closings(fixture: ReturnType<typeof createComponent>) {
    const closed = vi.fn();
    fixture.componentInstance.closed.subscribe(closed);
    return closed;
  }

  const escape = () =>
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));

  it('asks to be closed on Escape and on a click outside', () => {
    const fixture = createComponent(true);
    const closed = closings(fixture);
    escape();
    (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('button')!.click();
    expect(closed).toHaveBeenCalledTimes(2);
  });

  it('stays when it is not dismissible, or already closed', () => {
    const fixture = createComponent(true);
    const closed = closings(fixture);
    fixture.componentRef.setInput('dismissible', false);
    fixture.detectChanges();
    escape();
    fixture.componentRef.setInput('dismissible', true);
    fixture.componentRef.setInput('open', false);
    fixture.detectChanges();
    escape();
    expect(closed).not.toHaveBeenCalled();
  });

  it('gives focus back to what opened it', () => {
    const opener = document.body.appendChild(document.createElement('button'));
    opener.focus();
    const fixture = createComponent(true);
    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLElement>('[role="dialog"] > div')!
      .focus();
    fixture.componentRef.setInput('open', false);
    fixture.detectChanges();
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  it('only the last one opened answers to Escape', () => {
    const below = closings(createComponent(true));
    const above = closings(createComponent(true));
    escape();
    expect(above).toHaveBeenCalledTimes(1);
    expect(below).not.toHaveBeenCalled();
  });
});
