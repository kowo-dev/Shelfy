import { HttpErrorResponse, type HttpInterceptorFn, type HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '@env';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { Session } from './session';

const API_URL = `${environment.baseUrl}/`;
const AUTH_URL = `${environment.baseUrl}/auth/`;

export const sessionInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(API_URL)) return next(request);

  const session = inject(Session);
  const token = session.token();
  const withCookies = request.clone({ withCredentials: true });
  if (!token || request.url.startsWith(AUTH_URL)) return next(withCookies);

  return next(withToken(withCookies, token)).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
        return throwError(() => error);
      }
      return from(session.replace(token)).pipe(
        switchMap((fresh) => next(withToken(withCookies, fresh))),
      );
    }),
  );
};

function withToken<T>(request: HttpRequest<T>, token: string): HttpRequest<T> {
  return request.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
}
