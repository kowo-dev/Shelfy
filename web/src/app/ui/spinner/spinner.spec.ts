import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';

import { Spinner } from './spinner';

describe('Spinner', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Spinner],
      providers: [provideHttpClient()],
    }).compileComponents();
  });

  it('renders a status role element with the medium size by default', () => {
    const fixture = TestBed.createComponent(Spinner);
    fixture.detectChanges();

    const el = (fixture.nativeElement as HTMLElement).querySelector('[role="status"]')!;
    expect(el).not.toBeNull();
    expect(el.className).toContain('size-4');
    expect(el.getAttribute('aria-label')).toBe('Loading');
  });

  it('applies the small size class', () => {
    const fixture = TestBed.createComponent(Spinner);
    fixture.componentRef.setInput('size', 'sm');
    fixture.detectChanges();

    const el = (fixture.nativeElement as HTMLElement).querySelector('[role="status"]')!;
    expect(el.className).toContain('size-3.5');
  });

  it('applies the large size class', () => {
    const fixture = TestBed.createComponent(Spinner);
    fixture.componentRef.setInput('size', 'lg');
    fixture.detectChanges();

    const el = (fixture.nativeElement as HTMLElement).querySelector('[role="status"]')!;
    expect(el.className).toContain('size-5');
  });
});
