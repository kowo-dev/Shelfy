import { Component, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { errorMessage } from '@core/api/error-message';
import { Session } from '@core/session/session';
import { AccountStore } from '@domain/account';
import { LanguageService, TranslatePipe } from '@i18n';
import { AccountMenu } from '@ui/account-menu/account-menu';
import { AccountMenuItem } from '@ui/account-menu/account-menu-item';
import { BottomNav } from '@ui/bottom-nav/bottom-nav';
import { ButtonLink } from '@ui/button/button-link';
import { ConfirmDialog } from '@ui/confirm-dialog/confirm-dialog';
import { ConfirmService } from '@ui/confirm-dialog/confirm-service';
import { NavBar } from '@ui/nav-bar/nav-bar';
import type { NavLink } from '@ui/nav-bar/nav-link';
import { NavSearch } from '@ui/nav-search/nav-search';
import { Page } from '@ui/page/page';
import { ToastContainer } from '@ui/toast/toast-container';
import { ToastService } from '@ui/toast/toast-service';
import { ACCOUNT_LINKS, NAV_LINKS } from './navigation';

@Component({
  selector: 'shelfy-shell',
  imports: [
    AccountMenu,
    AccountMenuItem,
    BottomNav,
    ButtonLink,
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
  private readonly account = inject(AccountStore);
  private readonly confirm = inject(ConfirmService);
  private readonly language = inject(LanguageService);
  private readonly toasts = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly user = this.account.user;

  protected readonly accountLinks = ACCOUNT_LINKS;
  protected readonly links = computed<NavLink[]>(() =>
    NAV_LINKS.filter((link) => !link.signedIn || this.user()).map(({ path, label, icon }) => ({
      path,
      label: this.language.translate(label),
      icon,
    })),
  );

  constructor() {
    inject(Session)
      .expired.pipe(takeUntilDestroyed())
      .subscribe(() => this.toasts.warning(this.language.translate('shell.session.expired'), 6000));
    this.warnIfUnreachable();
  }

  protected async signOut(): Promise<void> {
    const accepted = await this.confirm.ask(
      this.language.translate('shell.account.signOut.message'),
      {
        title: this.language.translate('shell.account.signOut.title'),
        confirmLabel: this.language.translate('shell.account.signOut.label'),
      },
    );
    if (!accepted) return;
    try {
      await this.account.logout();
    } catch (error) {
      this.toasts.error(this.language.translate(errorMessage(error)));
    }
  }

  protected openSearch(): void {
    void this.router.navigateByUrl('/search');
  }

  private warnIfUnreachable(): void {
    if (!this.account.unreachable()) return;
    this.toasts.warning(this.language.translate('common.errors.unreachable'), 0, {
      label: this.language.translate('common.actions.retry'),
      run: () => void this.account.restore().then(() => this.warnIfUnreachable()),
    });
  }
}
