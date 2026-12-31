import en from './locales/en.json';

export type Translations = typeof en;

type KeysOf<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${KeysOf<T[K]>}`;
}[keyof T & string];

export type TranslationKey = KeysOf<Translations>;

export const LANGUAGES = ['en', 'fr'] as const;
export type Language = (typeof LANGUAGES)[number];
export const DEFAULT_LANGUAGE: Language = 'en';
export const DEFAULT_TRANSLATIONS: Translations = en;

const LOADERS: Record<Language, () => Promise<Translations>> = {
  en: () => Promise.resolve(en),
  fr: () => import('./locales/fr.json').then((file) => file.default),
};

export const loadTranslations = (language: Language): Promise<Translations> => LOADERS[language]();

export type TextParams = Record<string, string | number>;

export function readText(texts: Translations, key: TranslationKey, params: TextParams = {}) {
  const text = key
    .split('.')
    .reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], texts) as string;
  return text.replace(/\{(\w+)\}/g, (part, name: string) => String(params[name] ?? part));
}
