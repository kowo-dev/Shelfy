import { computed, Directive, input } from '@angular/core';

export type CardButtonState = 'hover' | 'pinned' | 'hidden' | 'choice' | 'chosen';

const TILE = 'grid size-11 place-items-center rounded-lg shadow-chip';
const GRAY = `${TILE} bg-background bg-linear-to-b from-button-secondary to-button-secondary text-text`;
const PRESSABLE = `${GRAY} pointer-events-auto cursor-pointer transition-[--tw-gradient-from,--tw-gradient-to,opacity,translate,scale] duration-base hover:from-button-secondary-hover hover:to-button-secondary-hover active:scale-press`;
const HIDDEN = `${GRAY} opacity-0 transition-opacity duration-fast`;

const STATES: Record<CardButtonState, string> = {
  hover: `${PRESSABLE} group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100 group-hover/card:translate-y-0 group-hover/card:opacity-100 [@media(hover:hover)]:translate-y-1.5 [@media(hover:hover)]:opacity-0`,
  pinned: PRESSABLE,
  hidden: HIDDEN,
  choice: `${HIDDEN} group-hover/card:opacity-100`,
  chosen: `${TILE} bg-accent text-on-brand`,
};

@Directive({ selector: '[shelfyCardButton]', host: { '[class]': 'classes()' } })
export class CardButton {
  readonly state = input.required<CardButtonState>({ alias: 'shelfyCardButton' });
  protected readonly classes = computed(() => STATES[this.state()]);
}
