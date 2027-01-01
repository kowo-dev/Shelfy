import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ApiError } from './api-error';
import { apiErrorInterceptor } from './api-error-interceptor';
import { errorMessage } from './error-message';

describe('API errors', () => {
  function request() {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    const failure = firstValueFrom(TestBed.inject(HttpClient).get('/x')).catch(
      (error: unknown) => error as ApiError,
    );
    return { failure, sent: TestBed.inject(HttpTestingController).expectOne('/x') };
  }

  it('reads the code and the detail sent by the server', async () => {
    const { failure, sent } = request();
    sent.flush(
      { code: 'EMAIL_NOT_VERIFIED', detail: 'Verify your email' },
      { status: 403, statusText: 'Forbidden' },
    );
    expect(await failure).toMatchObject({
      status: 403,
      code: 'EMAIL_NOT_VERIFIED',
      detail: 'Verify your email',
    });
  });

  it('accepts an answer that is not from the API', async () => {
    const { failure, sent } = request();
    sent.flush('<html>Bad gateway</html>', { status: 502, statusText: 'Bad Gateway' });
    expect(await failure).toMatchObject({ status: 502, code: 'UNKNOWN' });
  });

  it('gives status 0 when the network is down', async () => {
    const { failure, sent } = request();
    sent.error(new ProgressEvent('error'));
    expect(await failure).toMatchObject({ status: 0 });
  });

  it('finds the message to show', () => {
    expect(errorMessage(new ApiError(401, 'INVALID_CREDENTIALS', ''))).toBe(
      'common.errors.invalidCredentials',
    );
    expect(errorMessage(new ApiError(0, 'UNKNOWN', ''))).toBe('common.errors.unreachable');
    expect(errorMessage(new ApiError(429, 'X', ''))).toBe('common.errors.tooManyRequests');
    expect(errorMessage(new ApiError(500, 'X', ''))).toBe('common.errors.unexpected');
    expect(errorMessage(new Error('boom'))).toBe('common.errors.unexpected');
  });
});
