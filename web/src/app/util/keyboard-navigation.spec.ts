import { nextFocusIndex } from './keyboard-navigation';

describe('nextFocusIndex', () => {
  it('wraps around and jumps to the ends', () => {
    expect(nextFocusIndex('ArrowDown', 2, 3, 'vertical')).toBe(0);
    expect(nextFocusIndex('ArrowUp', 0, 3, 'vertical')).toBe(2);
    expect(nextFocusIndex('Home', 2, 3, 'vertical')).toBe(0);
    expect(nextFocusIndex('End', 0, 3, 'horizontal')).toBe(2);
  });

  it('starts from an end when nothing is focused yet', () => {
    expect(nextFocusIndex('ArrowDown', -1, 3, 'vertical')).toBe(0);
    expect(nextFocusIndex('ArrowUp', -1, 3, 'vertical')).toBe(2);
  });

  it('ignores the other axis, other keys and empty lists', () => {
    expect(nextFocusIndex('ArrowRight', 0, 3, 'vertical')).toBeNull();
    expect(nextFocusIndex('a', 0, 3, 'both')).toBeNull();
    expect(nextFocusIndex('Home', 0, 0, 'both')).toBeNull();
  });
});
