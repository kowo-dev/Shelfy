import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { BottomNav } from './bottom-nav';

describe('BottomNav', () => {
  async function setup(links = ['/recipes', '/pantry']) {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }])],
    });
    const fixture = TestBed.createComponent(BottomNav);
    fixture.componentRef.setInput(
      'links',
      links.map((path) => ({ path, label: path.slice(1), icon: 'home' })),
    );
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('renders nothing without links', async () => {
    const { el } = await setup([]);
    expect(el.querySelector('nav')).toBeNull();
  });

  it('follows the navigation', async () => {
    const { fixture, el } = await setup();
    await TestBed.inject(Router).navigateByUrl('/pantry');
    await fixture.whenStable();
    expect(el.querySelector('[aria-current="page"]')?.textContent).toContain('pantry');
  });

  it('puts the action in the middle and emits it', async () => {
    const { fixture, el } = await setup();
    expect(el.querySelector('button')).toBeNull();
    fixture.componentRef.setInput('button', { icon: 'plus', label: 'Ajouter' });
    await fixture.whenStable();
    const tags = [...el.querySelector('nav')!.children].map((child) => child.tagName);
    expect(tags).toEqual(['A', 'DIV', 'A']);
    expect(el.querySelector('button')?.getAttribute('aria-label')).toBe('Ajouter');

    let count = 0;
    fixture.componentInstance.action.subscribe(() => count++);
    el.querySelector('button')!.click();
    expect(count).toBe(1);
  });
});
