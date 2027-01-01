import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { LanguageService, TranslatePipe } from '@i18n';
import { AccountMenu, type AccountUser } from '@ui/account-menu/account-menu';
import { AccountMenuItem } from '@ui/account-menu/account-menu-item';
import { BottomNav } from '@ui/bottom-nav/bottom-nav';
import { Button } from '@ui/button/button';
import { ConfirmDialog } from '@ui/confirm-dialog/confirm-dialog';
import { ConfirmService } from '@ui/confirm-dialog/confirm-service';
import { NavBar } from '@ui/nav-bar/nav-bar';
import type { NavLink } from '@ui/nav-bar/nav-link';
import { NavSearch } from '@ui/nav-search/nav-search';
import { Page } from '@ui/page/page';
import { ToastContainer } from '@ui/toast/toast-container';
import { ACCOUNT_LINKS, NAV_LINKS } from './navigation';

const SAMPLE_USER: AccountUser = { displayName: 'Kowo', username: 'Dev' };

@Component({
  selector: 'shelfy-shell',
  imports: [
    AccountMenu,
    AccountMenuItem,
    BottomNav,
    Button,
    ConfirmDialog,
    NavBar,
    NavSearch,
    Page,
    ToastContainer,
    RouterLink,
    RouterOutlet,
    TranslatePipe,
  ],
  templateUrl: './shell.html',
})
export class Shell {
  private readonly confirm = inject(ConfirmService);
  private readonly language = inject(LanguageService);

  protected readonly user = signal<AccountUser | null>(SAMPLE_USER);

  protected readonly accountLinks = ACCOUNT_LINKS;
  protected readonly links = computed<NavLink[]>(() =>
    NAV_LINKS.filter((link) => !link.signedIn || this.user()).map(({ path, label, icon }) => ({
      path,
      label: this.language.translate(label),
      icon,
    })),
  );

  protected signIn(): void {
    this.user.set(SAMPLE_USER);
  }

  protected async signOut(): Promise<void> {
    const accepted = await this.confirm.ask(
      this.language.translate('shell.account.signOut.message'),
      {
        title: this.language.translate('shell.account.signOut.title'),
        confirmLabel: this.language.translate('shell.account.signOut.label'),
      },
    );
    if (accepted) this.user.set(null);
  }
}
