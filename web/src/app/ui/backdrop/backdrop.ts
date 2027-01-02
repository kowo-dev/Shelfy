import { Component, input } from '@angular/core';

@Component({
  selector: 'shelfy-backdrop',
  host: {
    class:
      'pointer-events-none absolute -inset-x-(--gutter-x,var(--frame-x)) -top-[calc(var(--nav-bar-height)+2.5rem)] bottom-0 -z-10 block overflow-hidden mask-b-from-35%',
    'aria-hidden': 'true',
  },
  template: `
    @if (imageUrl(); as url) {
      <img
        [src]="url"
        alt=""
        class="absolute inset-[-12%] size-[124%] max-w-none object-cover opacity-35 blur-[80px] saturate-[1.35]"
        draggable="false"
      />
    } @else {
      <span
        class="absolute inset-0 bg-[radial-gradient(60%_90%_at_10%_0%,color-mix(in_srgb,var(--color-brand)_16%,transparent),transparent_72%)]"
      ></span>
    }
  `,
})
export class Backdrop {
  readonly imageUrl = input<string | null>(null);
}
