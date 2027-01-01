import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '@env';
import { firstValueFrom, map } from 'rxjs';
import type { Account, Credentials } from './account.model';

interface UserDto {
  id: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
}

@Service()
export class AccountApi {
  private readonly http = inject(HttpClient);

  login(credentials: Credentials): Promise<string> {
    return firstValueFrom(
      this.http
        .post<{ accessToken: string }>(`${environment.baseUrl}/auth/login`, credentials)
        .pipe(map(({ accessToken }) => accessToken)),
    );
  }

  async logout(): Promise<void> {
    await firstValueFrom(this.http.post(`${environment.baseUrl}/auth/logout`, {}));
  }

  me(): Promise<Account> {
    return firstValueFrom(
      this.http.get<UserDto>(`${environment.baseUrl}/users/me`).pipe(map(toAccount)),
    );
  }
}

function toAccount({ id, username, displayName, avatarUrl }: UserDto): Account {
  return { id, username, displayName: displayName ?? username, avatarUrl };
}
