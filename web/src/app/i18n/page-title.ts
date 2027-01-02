import { effect, inject, Service, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { type RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { LanguageService } from './language';
import type { TranslationKey } from './translations';

@Service()
export class PageTitle extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly language = inject(LanguageService);

  private readonly key = signal<TranslationKey | undefined>(undefined);
  private readonly name = signal<string | undefined>(undefined);

  constructor() {
    super();
    effect(() => {
      const key = this.key();
      const page = this.name() ?? (key && this.language.translate(key));
      const appName = this.language.translate('app.name');
      this.title.setTitle(page ? `${page} · ${appName}` : appName);
    });
  }

  show(name: string): void {
    this.name.set(name);
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.name.set(undefined);
    this.key.set(this.buildTitle(snapshot) as TranslationKey | undefined);
  }
}
