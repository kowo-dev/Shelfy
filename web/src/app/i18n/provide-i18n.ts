import {
  type EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { TitleStrategy } from '@angular/router';
import { LanguageService } from './language';
import { PageTitle } from './page-title';

export function provideI18n(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideAppInitializer(() => inject(LanguageService).restore()),
    { provide: TitleStrategy, useExisting: PageTitle },
  ]);
}
