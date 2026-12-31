import en from './locales/en.json';
import { readText } from './translations';

describe('readText', () => {
  it('should fill the named parts, and leave the unknown ones visible', () => {
    const texts = { ...en, app: { name: '{count} games of {name}' } };
    expect(readText(texts, 'app.name', { count: 0, name: 'Sam' })).toBe('0 games of Sam');
    expect(readText(texts, 'app.name', { count: 3 })).toBe('3 games of {name}');
  });
});
