import { Component, input } from '@angular/core';
import { Breadcrumb, type Crumb } from '../breadcrumb/breadcrumb';

@Component({
  selector: 'shelfy-page-hero',
  imports: [Breadcrumb],
  host: { class: 'relative isolate block pb-8 md:pb-10' },
  template: `
    <div
      class="pointer-events-none absolute inset-x-[calc(var(--gutter-x,var(--frame-x))*-1)] -top-[calc(var(--nav-bar-height)+2.5rem)] bottom-0 -z-10 overflow-hidden mask-b-from-35%"
      aria-hidden="true"
    >
      @if (imageUrl(); as url) {
        <img
          [src]="url"
          alt=""
          class="absolute -inset-[12%] size-[124%] max-w-none object-cover opacity-35 blur-[80px] saturate-[1.35]"
          draggable="false"
        />
      } @else {
        <span
          class="absolute inset-0 bg-[radial-gradient(60%_90%_at_10%_0%,color-mix(in_srgb,var(--color-brand)_16%,transparent),transparent_72%)]"
        ></span>
      }
    </div>

    <header class="flex animate-rise-in flex-col gap-6 md:flex-row md:items-center md:gap-14">
      <div
        class="flex min-w-0 flex-1 flex-col gap-6"
        [class]="imageUrl() ? '' : 'md:flex-row md:items-end md:justify-between md:gap-10'"
      >
        <div class="min-w-0">
          @if (breadcrumb(); as trail) {
            <shelfy-breadcrumb class="mb-4" [trail]="trail" [current]="heading()" />
          }
          <h1 class="heading-page wrap-anywhere">{{ heading() }}</h1>
          @if (description(); as text) {
            <p class="mt-3 max-w-[60ch] text-base text-text-muted">{{ text }}</p>
          }
        </div>
        <div class="flex shrink-0 flex-wrap gap-2.5 empty:hidden">
          <ng-content select="[heroActions]" />
        </div>
      </div>
      @if (imageUrl(); as url) {
        <img
          [src]="url"
          alt=""
          class="aspect-3/2 w-full rounded-3xl bg-surface object-cover shadow-overlay max-md:order-first md:aspect-4/3 md:w-[clamp(16rem,34vw,28rem)] md:shrink-0"
          draggable="false"
        />
      }
    </header>
  `,
})
export class PageHero {
  readonly heading = input.required<string>();
  readonly description = input<string | null>(null);
  readonly breadcrumb = input<readonly Crumb[] | null>(null);
  readonly imageUrl = input<string | null>(null);
}
