import { Component, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { TranslatePipe } from '@i18n';
import { nextFocusIndex } from '@util/keyboard-navigation';
import { Avatar } from '../avatar/avatar';

export interface AccountUser {
  displayName: string;
  username?: string | null;
  avatarUrl?: string | null;
}

let nextId = 0;

@Component({
  selector: 'shelfy-account-menu',
  imports: [Avatar, TranslatePipe],
  host: {
    class: 'relative block',
    '(document:keydown.escape)': 'onEscape($event)',
    '(document:pointerdown)': 'closeOutside($event.target)',
    '(focusout)': 'closeOutside($event.relatedTarget)',
  },
  template: `
    <button
      #trigger
      type="button"
      class="grid cursor-pointer place-items-center rounded-full transition-[scale,filter] hover:brightness-110 active:scale-press"
      aria-haspopup="menu"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="menuId"
      [attr.aria-label]="('common.labels.accountMenu' | translate) + ', ' + user().displayName"
      (click)="open.set(!open())"
      (keydown)="onTriggerKeydown($event)"
    >
      <shelfy-avatar
        [displayName]="user().displayName"
        [avatarUrl]="user().avatarUrl ?? null"
        size="md"
        decorative
      />
    </button>

    @if (open()) {
      <div
        [id]="menuId"
        role="menu"
        tabindex="-1"
        [attr.aria-label]="'common.labels.accountMenu' | translate"
        class="absolute top-[calc(100%+8px)] right-0 z-30 max-h-[min(24rem,60dvh)] w-80 max-w-[calc(100vw-2rem)] min-w-55 origin-top-right animate-pop-in overflow-x-hidden overflow-y-auto overscroll-contain rounded-popover bg-surface-raised p-3 shadow-overlay max-md:fixed max-md:top-[4.25rem] max-md:right-3 max-md:w-[min(20rem,calc(100vw-1.5rem))]"
        animate.leave="animate-pop-out"
        (click)="onMenuClick($event)"
        (keydown)="onMenuKeydown($event)"
      >
        <div class="flex items-center gap-3.5 px-2.5 pt-2.5 pb-4">
          <shelfy-avatar
            [displayName]="user().displayName"
            [avatarUrl]="user().avatarUrl ?? null"
            size="md"
            decorative
          />
          <span class="min-w-0">
            <span class="block truncate text-base leading-tight font-bold text-text">{{
              user().displayName
            }}</span>
            @if (user().username) {
              <span class="mt-0.5 block truncate text-sm text-text-muted"
                >&#64;{{ user().username }}</span
              >
            }
          </span>
        </div>
        <ng-content />
      </div>
    }
  `,
})
export class AccountMenu {
  readonly user = input.required<AccountUser>();

  protected readonly menuId = `shelfy-account-menu-${nextId++}`;
  protected readonly open = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  constructor() {
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.open.set(false));
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown' && event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    this.open.set(true);
    setTimeout(() => this.items()[0]?.focus());
  }

  protected onMenuKeydown(event: KeyboardEvent): void {
    const items = this.items();
    const index = items.indexOf(document.activeElement as HTMLElement);
    const target = nextFocusIndex(event.key, index, items.length, 'vertical');
    if (target !== null) {
      event.preventDefault();
      items[target]?.focus();
    } else if (event.key === 'Tab') {
      this.open.set(false);
    }
  }

  protected onMenuClick(event: MouseEvent): void {
    if (!(event.target as Element).closest('[role="menuitem"]')) return;
    this.trigger().nativeElement.focus();
    this.open.set(false);
  }

  protected onEscape(event: Event): void {
    if (!this.open()) return;
    event.preventDefault();
    this.open.set(false);
    this.trigger().nativeElement.focus();
  }

  protected closeOutside(target: EventTarget | null): void {
    if (target && !this.host.contains(target as Node)) this.open.set(false);
  }

  private items(): HTMLElement[] {
    return [...this.host.querySelectorAll<HTMLElement>('[role="menuitem"]')];
  }
}
