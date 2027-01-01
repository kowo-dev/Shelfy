import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@i18n';
import { ButtonLink } from '@ui/button/button-link';
import { EmptyState } from '@ui/empty-state/empty-state';

@Component({
  selector: 'shelfy-not-found',
  imports: [ButtonLink, EmptyState, RouterLink, TranslatePipe],
  template: `
    <shelfy-empty-state
      layout="page"
      [heading]="'pages.notFound.title' | translate"
      [description]="'pages.notFound.description' | translate"
    >
      <a shelfyButtonLink variant="primary" routerLink="/">{{
        'pages.notFound.backHome' | translate
      }}</a>
    </shelfy-empty-state>
  `,
})
export class NotFound {}
