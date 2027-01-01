import { booleanAttribute, Component, computed, input, linkedSignal } from '@angular/core';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const SIZE_CLASS: Record<AvatarSize, string> = {
  xs: 'size-7',
  sm: 'size-9',
  md: 'size-11',
  lg: 'size-16',
  xl: 'size-24',
};

@Component({
  selector: 'shelfy-avatar',
  template: `
    @if (picture(); as url) {
      <img [src]="url" alt="" class="size-full rounded-full object-cover" (error)="onError()" />
    } @else {
      <span
        class="flex size-full items-center justify-center rounded-full bg-avatar font-display text-[40cqw] leading-none font-extrabold text-on-avatar"
        aria-hidden="true"
      >
        {{ initials() }}
      </span>
    }
  `,
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': 'decorative() ? null : "img"',
    '[attr.aria-label]': 'decorative() ? null : displayName()',
    '[attr.aria-hidden]': 'decorative() ? true : null',
  },
})
export class Avatar {
  readonly displayName = input.required<string>();
  readonly avatarUrl = input<string | null>(null);
  readonly size = input<AvatarSize>('sm');
  readonly decorative = input(false, { transform: booleanAttribute });

  protected readonly picture = linkedSignal(() => this.avatarUrl());
  protected readonly hostClass = computed(
    () => `@container inline-block shrink-0 ${SIZE_CLASS[this.size()]}`,
  );
  protected readonly initials = computed(() =>
    this.displayName()
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join(''),
  );

  protected onError(): void {
    this.picture.set(null);
  }
}
