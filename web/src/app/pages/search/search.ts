import { Component, signal } from '@angular/core';
import { TranslatePipe } from '@i18n';
import { PageHero } from '@ui/page-hero/page-hero';

@Component({
  selector: 'shelfy-search',
  templateUrl: './search.html',
  imports: [PageHero, TranslatePipe],
})
export class Search {
  protected readonly resultCount = signal(0);
}
