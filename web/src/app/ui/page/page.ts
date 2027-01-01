import { afterNextRender, Directive, ElementRef, inject, Injector } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import { removeQuery } from '@util/url';

@Directive({
  selector: '[shelfyPage]',
  host: {
    class:
      'relative block min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto [scrollbar-gutter:stable] px-gutter py-10 max-md:pb-(--bottom-nav-clearance)',
  },
})
export class Page {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);

  private readonly positions = new Map<number, number>();
  private currentId = 0;
  private restoredId: number | null = null;
  private path = removeQuery(this.router.url);

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.positions.set(this.currentId, this.element.scrollTop);
        this.restoredId = event.restoredState?.navigationId ?? null;
      } else if (event instanceof NavigationEnd) {
        this.currentId = event.id;
        this.onArrival(removeQuery(event.urlAfterRedirects));
      }
    });
  }

  private onArrival(path: string): void {
    const changed = path !== this.path;
    this.path = path;
    if (!changed) return;
    const top = this.restoredId === null ? 0 : (this.positions.get(this.restoredId) ?? 0);
    afterNextRender({ write: () => (this.element.scrollTop = top) }, { injector: this.injector });
  }
}
