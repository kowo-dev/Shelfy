import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationSkipped,
  Router,
  RouterLink,
} from '@angular/router';
import { filter } from 'rxjs';
import { scrollBehavior } from '@util/scroll';
import { Icon, type IconName } from '../icon/icon';
import { isLinkActive, type NavLink } from '../nav-bar/nav-link';

export interface BottomNavButton {
  icon: IconName;
  label: string;
}

@Component({
  selector: 'shelfy-bottom-nav',
  imports: [NgTemplateOutlet, RouterLink, Icon],
  templateUrl: './bottom-nav.html',
})
export class BottomNav {
  private readonly router = inject(Router);
  readonly links = input<readonly NavLink[]>([]);
  readonly button = input<BottomNavButton | null>(null);
  readonly scrollTarget = input<HTMLElement | null>(null);

  readonly action = output<void>();

  private readonly url = signal(this.router.url);
  protected readonly middle = computed(() => Math.floor(this.links().length / 2));

  constructor() {
    this.router.events
      .pipe(
        filter(
          (event) =>
            event instanceof NavigationEnd ||
            event instanceof NavigationCancel ||
            event instanceof NavigationError ||
            event instanceof NavigationSkipped,
        ),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.url.set(this.router.url));
  }

  protected isActive(link: NavLink): boolean {
    return isLinkActive(this.url(), link);
  }

  protected onAction(): void {
    navigator.vibrate?.(8);
    this.action.emit();
  }

  protected onTab(link: NavLink): void {
    navigator.vibrate?.(6);
    this.url.set(link.path);
    this.scrollTarget()?.scrollTo({ top: 0, behavior: scrollBehavior() });
  }
}
