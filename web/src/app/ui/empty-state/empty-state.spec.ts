import { TestBed } from '@angular/core/testing';
import { EmptyState } from './empty-state';

describe('EmptyState', () => {
  it('shows only what it is given, in the chosen layout', async () => {
    const fixture = TestBed.createComponent(EmptyState);
    const el = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('heading', 'Nothing here');
    await fixture.whenStable();
    expect(el.querySelector('h2')?.textContent).toBe('Nothing here');
    expect(el.querySelector('p')).toBeNull();
    expect(el.querySelector('.min-h-page')).toBeNull();

    fixture.componentRef.setInput('layout', 'page');
    fixture.componentRef.setInput('description', 'Try again');
    await fixture.whenStable();
    expect(el.querySelector('.min-h-page p')?.textContent).toBe('Try again');
  });
});
