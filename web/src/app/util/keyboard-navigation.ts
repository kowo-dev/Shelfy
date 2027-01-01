export type NavigationAxis = 'horizontal' | 'vertical' | 'both';

const STEPS: Record<NavigationAxis, Record<string, 1 | -1>> = {
  horizontal: { ArrowRight: 1, ArrowLeft: -1 },
  vertical: { ArrowDown: 1, ArrowUp: -1 },
  both: { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 },
};

export function nextFocusIndex(
  key: string,
  index: number,
  count: number,
  axis: NavigationAxis,
): number | null {
  if (count === 0) return null;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  const step = STEPS[axis][key];
  if (!step) return null;
  if (index < 0) return step === 1 ? 0 : count - 1;
  return (index + step + count) % count;
}
