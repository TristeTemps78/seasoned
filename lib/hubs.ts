import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type Locale } from './i18n/engine';
import { pathIn } from './routes';
import type { BrowseQuery } from '../src/catalog/provider';

/**
 * Evergreen decision hubs — static/ISR SEO landing pages backed by `browse()`.
 *
 * Pure module importing only from `i18n/engine`, `routes`, and `provider` types so
 * client components like `LanguagePicker` can map localized slugs without pulling
 * translation dictionaries into the browser bundle (`tests/i18n-split.test.ts`).
 */
export type HubId =
  | 'short_completed'
  | 'completed_crime'
  | 'completed_scifi'
  | 'completed_drama'
  | 'completed_comedy'
  | 'completed_animation'
  | 'long_completed'
  | 'currently_airing';

export interface DecisionHub {
  readonly id: HubId;
  readonly slugs: Readonly<Record<Locale, string>>;
  readonly query: BrowseQuery;
}

export const DECISION_HUBS: readonly DecisionHub[] = [
  {
    id: 'short_completed',
    slugs: {
      en: 'short-completed-series',
      fr: 'mini-series-terminees',
    },
    query: { run: 'ended', length: 'short', sort: 'rating' },
  },
  {
    id: 'completed_crime',
    slugs: {
      en: 'completed-crime-series',
      fr: 'policier-termine',
    },
    query: { genre: 'crime', run: 'ended', sort: 'rating' },
  },
  {
    id: 'completed_scifi',
    slugs: {
      en: 'completed-scifi-series',
      fr: 'science-fiction-terminee',
    },
    query: { genre: 'sci_fi', run: 'ended', sort: 'rating' },
  },
  {
    id: 'completed_drama',
    slugs: {
      en: 'completed-drama-series',
      fr: 'drame-termine',
    },
    query: { genre: 'drama', run: 'ended', sort: 'rating' },
  },
  {
    id: 'completed_comedy',
    slugs: {
      en: 'completed-comedy-series',
      fr: 'comedie-terminee',
    },
    query: { genre: 'comedy', run: 'ended', sort: 'rating' },
  },
  {
    id: 'completed_animation',
    slugs: {
      en: 'completed-animation-series',
      fr: 'animation-terminee',
    },
    query: { genre: 'animation', run: 'ended', sort: 'rating' },
  },
  {
    id: 'long_completed',
    slugs: {
      en: 'long-completed-series',
      fr: 'grandes-series-terminees',
    },
    query: { run: 'ended', length: 'long', sort: 'rating' },
  },
  {
    id: 'currently_airing',
    slugs: {
      en: 'currently-airing-series',
      fr: 'en-cours',
    },
    query: { run: 'running', sort: 'popular' },
  },
];

export function hubPath(hub: DecisionHub, locale: Locale = DEFAULT_LOCALE): string {
  return pathIn(`/selections/${hub.slugs[locale]}`, locale);
}

export function hubBySlug(slug: string): DecisionHub | undefined {
  return DECISION_HUBS.find((hub) =>
    SUPPORTED_LOCALES.some((locale) => hub.slugs[locale] === slug),
  );
}

export function hubAlternates(
  hub: DecisionHub,
  locale: Locale = DEFAULT_LOCALE,
): {
  readonly canonical: string;
  readonly languages: Readonly<Record<string, string>>;
} {
  const languages: Record<string, string> = {};
  for (const other of SUPPORTED_LOCALES) {
    languages[other] = hubPath(hub, other);
  }
  languages['x-default'] = hubPath(hub, DEFAULT_LOCALE);

  return { canonical: hubPath(hub, locale), languages };
}

export function hubBrowseHref(hub: DecisionHub, locale: Locale = DEFAULT_LOCALE): string {
  const params = new URLSearchParams();
  if (hub.query.genre !== undefined) params.set('genre', hub.query.genre);
  if (hub.query.decade !== undefined) params.set('annees', String(hub.query.decade));
  if (hub.query.run !== undefined) params.set('etat', hub.query.run);
  if (hub.query.length !== undefined) params.set('duree', hub.query.length);
  if (hub.query.sort !== undefined && hub.query.sort !== 'popular') {
    params.set('tri', hub.query.sort);
  }
  const suffix = params.toString();
  return `${pathIn('/parcourir', locale)}${suffix === '' ? '' : `?${suffix}`}`;
}

/**
 * Translate a bare `/selections/<slug>` path to its localized equivalent in `targetLocale`.
 * Returns `undefined` if `barePath` is not a decision hub URL.
 */
export function translateHubPath(barePath: string, targetLocale: Locale): string | undefined {
  const match = /^\/selections\/([^/]+)$/.exec(barePath);
  if (match === null || match[1] === undefined) return undefined;
  const hub = hubBySlug(match[1]);
  if (hub === undefined) return undefined;
  return hubPath(hub, targetLocale);
}
