import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { environment } from '@env';
import { firstValueFrom, Subject, timeout } from 'rxjs';
import { ApiError } from '../api/api-error';
import { RELOAD_PAGE } from './reload-page';
import { tokenOwner } from './token-owner';

const REFRESH_TIMEOUT_MS = 10_000;
const REJECTED_STATUSES = [400, 401, 403];

@Service()
export class Session {
  private readonly http = inject(HttpClient);
  private readonly reloadPage = inject(RELOAD_PAGE);

  private readonly accessToken = signal<string | null>(null);
  private readonly expiredEvents = new Subject<void>();
  private refreshing: Promise<string> | null = null;

  readonly token = this.accessToken.asReadonly();
  readonly signedIn = computed(() => this.token() !== null);
  readonly expired = this.expiredEvents.asObservable();

  start(token: string): void {
    this.accessToken.set(token);
  }

  clear(): void {
    this.accessToken.set(null);
  }

  async restore(): Promise<boolean> {
    if (this.signedIn()) return true;
    try {
      await this.refresh();
      return true;
    } catch (error) {
      if (isRejected(error)) return false;
      throw error;
    }
  }

  async replace(refused: string): Promise<string> {
    const current = this.token();
    if (!current) throw new ApiError(401, 'UNAUTHORIZED', 'The session has ended');
    return current === refused ? this.refresh() : current;
  }

  private refresh(): Promise<string> {
    this.refreshing ??= this.requestToken().finally(() => (this.refreshing = null));
    return this.refreshing;
  }

  private async requestToken(): Promise<string> {
    const previous = this.token();
    try {
      const { accessToken } = await firstValueFrom(
        this.http
          .post<{ accessToken: string }>(`${environment.baseUrl}/auth/refresh`, {})
          .pipe(timeout(REFRESH_TIMEOUT_MS)),
      );
      if (previous && tokenOwner(previous) !== tokenOwner(accessToken)) {
        this.reloadPage();
        throw new Error('Another account signed in from another tab');
      }
      this.accessToken.set(accessToken);
      return accessToken;
    } catch (error) {
      if (previous && isRejected(error)) {
        this.clear();
        this.expiredEvents.next();
      }
      throw error;
    }
  }
}

function isRejected(error: unknown): boolean {
  return error instanceof ApiError && REJECTED_STATUSES.includes(error.status);
}
