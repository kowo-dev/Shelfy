import { DOCUMENT, inject, Service, signal } from '@angular/core';
import {
  DEFAULT_LANGUAGE,
  DEFAULT_TRANSLATIONS,
  type Language,
  LANGUAGES,
  loadTranslations,
  readText,
  type TextParams,
  type TranslationKey,
} from './translations';

const STORAGE_KEY = 'shelfy.language';

@Service()
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly texts = signal(DEFAULT_TRANSLATIONS);
  private readonly language = signal<Language>(DEFAULT_LANGUAGE);

  readonly current = this.language.asReadonly();

  translate(key: TranslationKey, params?: TextParams): string {
    return readText(this.texts(), key, params);
  }

  async use(language: Language): Promise<void> {
    await this.show(language);
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      return;
    }
  }

  restore(): Promise<void> {
    return this.show(LANGUAGES.find((language) => language === saved()) ?? DEFAULT_LANGUAGE);
  }

  private async show(language: Language): Promise<void> {
    this.texts.set(await loadTranslations(language));
    this.language.set(language);
    this.document.documentElement.lang = language;
  }
}

function saved(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}
