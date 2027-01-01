const layers: object[] = [];

export function openLayer(layer: object): void {
  closeLayer(layer);
  layers.push(layer);
}

export function closeLayer(layer: object): void {
  const index = layers.indexOf(layer);
  if (index >= 0) layers.splice(index, 1);
}

export const isTopLayer = (layer: object): boolean => layers.at(-1) === layer;

export const hasOpenLayer = (): boolean => layers.length > 0;

export function showOnTop(element: HTMLElement): void {
  if (typeof element.showPopover !== 'function') return;
  if (element.matches(':popover-open')) element.hidePopover();
  element.showPopover();
}
