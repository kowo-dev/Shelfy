import { afterNextRender, DestroyRef, Directive, ElementRef, inject, output } from '@angular/core';

@Directive({ selector: '[shelfyReveal]' })
export class Reveal {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);

  readonly revealed = output<void>({ alias: 'shelfyReveal' });

  constructor() {
    afterNextRender(() => {
      const observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        this.revealed.emit();
      });
      observer.observe(this.element);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
