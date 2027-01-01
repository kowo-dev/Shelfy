import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { mediaQuerySignal } from '@util/media-query';
import { isLinkActive, type NavLink } from './nav-link';

@Component({
  selector: 'shelfy-nav-bar',
  imports: [RouterLink],
  templateUrl: './nav-bar.html',
  host: { class: 'contents' },
})
export class NavBar {
  private readonly router = inject(Router);
  readonly brand = input.required<string>();
  readonly homePath = input('/');
  readonly links = input<readonly NavLink[]>([]);
  readonly overlay = input(false);
  readonly solidAt = input(0);
  readonly scrollTarget = input<HTMLElement | null>(null);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );
  private readonly scrollTop = signal(0);
  private readonly phone = mediaQuerySignal('(width < 48rem)');

  protected readonly solid = computed(() =>
    this.phone() ? this.scrollTop() > 0 : !this.overlay() || this.scrollTop() > this.solidAt(),
  );
  protected readonly activePath = computed(
    () => this.links().find((link) => isLinkActive(this.url(), link))?.path ?? null,
  );

  constructor() {
    effect((onCleanup) => {
      const target = this.scrollTarget();
      if (!target) return;
      const update = (): void => this.scrollTop.set(target.scrollTop);
      target.addEventListener('scroll', update, { passive: true });
      update();
      onCleanup(() => target.removeEventListener('scroll', update));
    });
  }
}
