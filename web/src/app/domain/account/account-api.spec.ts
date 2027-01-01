import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@env';
import { AccountApi } from './account-api';

describe('AccountApi', () => {
  it('keeps the useful fields, and names the user by username when needed', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const account = TestBed.inject(AccountApi).me();
    TestBed.inject(HttpTestingController)
      .expectOne(`${environment.baseUrl}/users/me`)
      .flush({ id: '1', username: 'kowo', displayName: null, avatarUrl: null, email: 'a@b.c' });
    expect(await account).toEqual({
      id: '1',
      username: 'kowo',
      displayName: 'kowo',
      avatarUrl: null,
    });
  });
});
