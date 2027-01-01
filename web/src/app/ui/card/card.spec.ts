import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Card } from './card';

describe('Card', () => {
  function create() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Card);
    fixture.componentRef.setInput('heading', 'Title');
    fixture.detectChanges();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  it('is plain text, a button when it can be opened, and a link with a page', () => {
    const { fixture, element } = create();
    expect(element.querySelector('a, button')).toBeNull();

    fixture.componentRef.setInput('openable', true);
    fixture.detectChanges();
    let opened = 0;
    fixture.componentInstance.opened.subscribe(() => opened++);
    element.querySelector('button')?.click();
    expect(opened).toBe(1);

    fixture.componentRef.setInput('link', '/page');
    fixture.detectChanges();
    expect(element.querySelector('button')).toBeNull();
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/page');
  });

  it('has a second button to edit, apart from its main one', () => {
    const { fixture, element } = create();
    const done: string[] = [];
    fixture.componentInstance.acted.subscribe(() => done.push('acted'));
    fixture.componentInstance.edited.subscribe(() => done.push('edited'));
    fixture.componentRef.setInput('action', { type: 'added', label: 'Remove Title' });
    fixture.componentRef.setInput('editLabel', 'Edit Title');
    fixture.detectChanges();
    element.querySelector<HTMLElement>('[aria-label="Edit Title"]')?.click();
    element.querySelector<HTMLElement>('[aria-label="Remove Title"]')?.click();
    expect(done).toEqual(['edited', 'acted']);
  });

  it('replaces a picture that does not load, then tries the next one', () => {
    const { fixture, element } = create();
    fixture.componentRef.setInput('imageUrl', 'broken.jpg');
    fixture.detectChanges();
    element.querySelector('img')?.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(element.querySelector('img')).toBeNull();

    fixture.componentRef.setInput('imageUrl', 'other.jpg');
    fixture.detectChanges();
    expect(element.querySelector('img')?.getAttribute('src')).toBe('other.jpg');
  });

  it('keeps the line of the description when there is none', () => {
    const { fixture, element } = create();
    const line = () => element.querySelector('p:last-of-type');
    expect(line()?.textContent.trim()).toBe('');
    fixture.componentRef.setInput('description', 'Status');
    fixture.detectChanges();
    expect(line()?.textContent).toContain('Status');
  });

  it('holds the place of a missing rating with a dash', () => {
    const { fixture, element } = create();
    const dash = '[aria-label="No rating"]';
    expect(element.querySelector(dash)).toBeNull();
    fixture.componentRef.setInput('rating', { value: null });
    fixture.detectChanges();
    expect(element.querySelector(dash)).not.toBeNull();
    fixture.componentRef.setInput('rating', { value: 4 });
    fixture.detectChanges();
    expect(element.querySelector(dash)).toBeNull();
    expect(element.querySelector('[aria-label="4 out of 5"]')).not.toBeNull();
  });

  it('shows the average of everyone in gray', () => {
    const { fixture, element } = create();
    const rating = { value: 4.2, community: true };
    fixture.componentRef.setInput('rating', rating);
    fixture.detectChanges();
    const shown = element.querySelector('[aria-label="Community rating: 4.2 out of 5"]');
    expect(shown?.classList).toContain('text-text-muted');
  });

  it('names its button after what it does', () => {
    const { fixture, element } = create();
    let acted = 0;
    fixture.componentInstance.acted.subscribe(() => acted++);
    fixture.componentRef.setInput('action', { type: 'add', label: 'Add Title' });
    fixture.detectChanges();
    element.querySelector<HTMLButtonElement>('[aria-label="Add Title"]')?.click();
    expect(acted).toBe(1);

    fixture.componentRef.setInput('action', { type: 'added', label: 'Remove Title' });
    fixture.detectChanges();
    expect(element.querySelector('[aria-label="Remove Title"]')).not.toBeNull();
  });

  it('marks an added card at rest, and edits it from there', () => {
    const { fixture, element } = create();
    let edited = 0;
    fixture.componentInstance.edited.subscribe(() => edited++);
    fixture.componentRef.setInput('editLabel', 'Edit');
    fixture.componentRef.setInput('action', { type: 'added', label: 'Remove' });
    fixture.detectChanges();
    const button = () => element.querySelector<HTMLButtonElement>('[aria-label="Edit"]');
    const mark = () => button()?.querySelector('shelfy-icon[name="bookmark"]');
    expect(mark()).not.toBeNull();
    expect(button()?.className).not.toContain(']:opacity-0');
    button()?.click();
    expect(edited).toBe(1);

    fixture.componentRef.setInput('action', { type: 'remove', label: 'Remove' });
    fixture.detectChanges();
    expect(mark()).toBeNull();
    expect(button()?.className).toContain(']:opacity-0');
  });

  it('shows a bin on what removes, not on what adds', () => {
    const { fixture, element } = create();
    const bin = (type: string) => {
      fixture.componentRef.setInput('action', { type, label: 'Action' });
      fixture.detectChanges();
      return element.querySelector('[aria-label="Action"] shelfy-icon[name="trash"]');
    };
    expect(bin('add')).toBeNull();
    expect(bin('added')).not.toBeNull();
    expect(bin('remove')).not.toBeNull();
  });

  it('opens the page from its own link when the card edits', () => {
    const { fixture, element } = create();
    fixture.componentRef.setInput('page', { link: '/page', label: 'View Title' });
    fixture.detectChanges();
    expect(element.querySelector('[aria-label="View Title"]')?.getAttribute('href')).toBe('/page');
  });

  it('selects instead of opening during a selection', () => {
    const { fixture, element } = create();
    let opened = 0;
    fixture.componentInstance.opened.subscribe(() => opened++);
    fixture.componentRef.setInput('link', '/page');
    fixture.componentRef.setInput('selecting', true);
    fixture.detectChanges();
    const box = element.querySelector<HTMLElement>('[role="checkbox"]');
    box?.click();
    fixture.detectChanges();
    expect(box?.getAttribute('aria-checked')).toBe('true');
    expect(element.querySelector('a')).toBeNull();
    expect(opened).toBe(0);
  });

  it('starts a selection with a long press, not with a scroll', () => {
    vi.useFakeTimers();
    const { fixture, element } = create();
    fixture.componentRef.setInput('selectLabel', 'Select Title');
    fixture.detectChanges();
    const touch = (type: string, clientY: number) => {
      const event = new MouseEvent(type, { clientY, bubbles: true });
      element.dispatchEvent(Object.assign(event, { pointerType: 'touch' }));
    };
    touch('pointerdown', 0);
    touch('pointermove', 40);
    vi.advanceTimersByTime(600);
    expect(fixture.componentInstance.selected()).toBe(false);

    touch('pointerdown', 0);
    vi.advanceTimersByTime(600);
    expect(fixture.componentInstance.selected()).toBe(true);
    vi.useRealTimers();
  });

  it('never loads the picture of a masked content', () => {
    const { fixture, element } = create();
    fixture.componentRef.setInput('imageUrl', 'image.jpg');
    fixture.componentRef.setInput('masked', true);
    fixture.detectChanges();
    expect(element.querySelector('img')).toBeNull();
  });
});
