import { Component } from '@angular/core';
import { TranslatePipe } from '@i18n';
import { PageHero } from '@ui/page-hero/page-hero';

@Component({
  selector: 'shelfy-home',
  imports: [PageHero, TranslatePipe],
  template: `
    <shelfy-page-hero
      [heading]="'pages.home.title' | translate"
      [description]="'pages.home.description' | translate"
    />
  `,
})
export class Home {}
