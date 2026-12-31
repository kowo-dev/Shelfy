import { inject, Pipe, type PipeTransform } from '@angular/core';
import { LanguageService } from './language';
import type { TextParams, TranslationKey } from './translations';

@Pipe({ name: 'translate', pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly language = inject(LanguageService);

  transform(key: TranslationKey, params?: TextParams): string {
    return this.language.translate(key, params);
  }
}
