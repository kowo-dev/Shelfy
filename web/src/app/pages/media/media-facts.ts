import type { MediaDetail } from '@domain/catalog';
import type { TranslationKey } from '@i18n';

export interface MediaFact {
  label: TranslationKey;
  value: string;
}

export function factsOf(media: MediaDetail, language: string): MediaFact[] {
  const facts: [name: keyof typeof LABELS, value: string | null][] = [
    ['releaseDate', formatDate(media.releaseDate, language)],
  ];
  switch (media.kind) {
    case 'movie':
      facts.push(
        ['originalTitle', media.originalTitle === media.title ? null : media.originalTitle],
        ['studios', media.studios.join(', ')],
      );
      break;
    case 'game':
      facts.push(
        ['developers', media.developers.join(', ')],
        ['publishers', media.publishers.join(', ')],
        ['platforms', media.platforms.join(', ')],
        ['gameModes', media.gameModes.join(', ')],
      );
  }
  return facts.flatMap(([name, value]) => (value ? [{ label: LABELS[name], value }] : []));
}

const LABELS = {
  releaseDate: 'pages.media.facts.releaseDate',
  originalTitle: 'pages.media.facts.originalTitle',
  studios: 'pages.media.facts.studios',
  developers: 'pages.media.facts.developers',
  publishers: 'pages.media.facts.publishers',
  platforms: 'pages.media.facts.platforms',
  gameModes: 'pages.media.facts.gameModes',
} satisfies Record<string, TranslationKey>;

function formatDate(date: string | null, language: string): string | null {
  return date
    ? new Intl.DateTimeFormat(language, { dateStyle: 'long', timeZone: 'UTC' }).format(
        new Date(date),
      )
    : null;
}
