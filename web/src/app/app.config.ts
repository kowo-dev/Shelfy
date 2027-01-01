import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  type ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { apiErrorInterceptor } from '@core/api/api-error-interceptor';
import { sessionInterceptor } from '@core/session/session-interceptor';
import { AccountStore } from '@domain/account';
import { provideI18n } from '@i18n';
import { provideIcons } from '@ui/icon/provide-icons';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([apiErrorInterceptor, sessionInterceptor])),
    provideAppInitializer(() => inject(AccountStore).restore()),
    provideIcons(),
    provideI18n(),
  ],
};
