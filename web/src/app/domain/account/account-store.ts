import { computed, inject, Service, signal } from '@angular/core';
import { RELOAD_PAGE } from '@core/session/reload-page';
import { Session } from '@core/session/session';
import type { Account, Credentials } from './account.model';
import { AccountApi } from './account-api';

@Service()
export class AccountStore {
  private readonly api = inject(AccountApi);
  private readonly session = inject(Session);
  private readonly reloadPage = inject(RELOAD_PAGE);

  private readonly loaded = signal<Account | null>(null);
  private readonly restoreFailed = signal(false);

  readonly user = computed(() => (this.session.signedIn() ? this.loaded() : null));
  readonly unreachable = this.restoreFailed.asReadonly();

  async restore(): Promise<void> {
    this.restoreFailed.set(false);
    try {
      if (await this.session.restore()) this.loaded.set(await this.api.me());
    } catch {
      this.restoreFailed.set(true);
    }
  }

  async login(credentials: Credentials): Promise<void> {
    this.session.start(await this.api.login(credentials));
    try {
      this.loaded.set(await this.api.me());
    } catch (error) {
      this.session.clear();
      throw error;
    }
    this.restoreFailed.set(false);
  }

  async logout(): Promise<void> {
    await this.api.logout();
    this.reloadPage();
  }
}
