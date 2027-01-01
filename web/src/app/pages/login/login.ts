import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { errorMessage } from '@core/api/error-message';
import { AccountStore } from '@domain/account';
import { type TranslationKey, TranslatePipe } from '@i18n';
import { Button } from '@ui/button/button';
import { Icon } from '@ui/icon/icon';
import { TextField } from '@ui/text-field/text-field';

@Component({
  selector: 'shelfy-login',
  imports: [Button, FormField, FormRoot, Icon, TextField, TranslatePipe],
  templateUrl: './login.html',
  host: { class: 'grid min-h-page content-center' },
})
export class Login {
  private readonly account = inject(AccountStore);
  private readonly router = inject(Router);

  protected readonly failure = signal<TranslationKey | null>(null);
  protected readonly form = form(
    signal({ email: '', password: '' }),
    (path) => {
      required(path.email);
      email(path.email);
      required(path.password);
    },
    {
      submission: {
        action: () => this.signIn(),
        onInvalid: (field) => field().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    },
  );

  private async signIn(): Promise<void> {
    this.failure.set(null);
    try {
      await this.account.login(this.form().value());
      await this.router.navigateByUrl('/');
    } catch (error) {
      this.failure.set(errorMessage(error));
    }
  }
}
