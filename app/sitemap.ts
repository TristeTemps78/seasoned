import type { MetadataRoute } from 'next';
import { discover } from '@/lib/catalog';
import { EVERGREEN_SERIES_IDS } from '@/lib/evergreen-series';
import { DECISION_HUBS, hubPath } from '@/lib/hubs';
import { siteUrl } from '@/lib/site';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type Locale } from '@/lib/i18n';
import { pathIn } from '@/lib/routes';

/**
 * Regeneration quotidienne. Le sitemap est un fichier, pas une requete par visiteur.
 */
export const revalidate = 86_400;

/**
 * Nombre de pages de resultats parcourues par liste (20 series chacune).
 *
 * Trois listes x 3 pages = 9 appels par jour, pour ~180 series en plus du socle
 * evergreen epingle. On ne publie pas `lastModified: now` sans horodatage reel,
 * pour que les moteurs gardent confiance dans le sitemap.
 */
const PAGES_PER_LIST = 3;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();

  const lists = await Promise.all(
    (['trending', 'popular', 'on_the_air'] as const).flatMap((kind) =>
      Array.from({ length: PAGES_PER_LIST }, (_, i) => discover(kind, i + 1)),
    ),
  );

  const absolute = (path: string, locale: Locale): string => {
    const p = pathIn(path, locale);
    return p === '/' ? base : `${base}${p}`;
  };

  const languagesOf = (path: string): MetadataRoute.Sitemap[number]['alternates'] => ({
    languages: {
      ...Object.fromEntries(SUPPORTED_LOCALES.map((locale) => [locale, absolute(path, locale)])),
      'x-default': absolute(path, DEFAULT_LOCALE),
    },
  });

  const hubEntries: MetadataRoute.Sitemap = DECISION_HUBS.map((hub) => ({
    url: `${base}${hubPath(hub, DEFAULT_LOCALE)}`,
    changeFrequency: 'weekly',
    priority: 0.85,
    alternates: {
      languages: {
        ...Object.fromEntries(
          SUPPORTED_LOCALES.map((locale) => [locale, `${base}${hubPath(hub, locale)}`]),
        ),
        'x-default': `${base}${hubPath(hub, DEFAULT_LOCALE)}`,
      },
    },
  }));

  // Une serie peut figurer a la fois dans le socle evergreen et dans plusieurs listes :
  // on ne la publie qu'une fois.
  const seen = new Set<string>();
  const seriesEntries: MetadataRoute.Sitemap = [];

  const pushSeries = (providerId: string) => {
    if (seen.has(providerId)) return;
    seen.add(providerId);
    const path = `/serie/${providerId}`;
    seriesEntries.push({
      url: `${base}${path}`,
      changeFrequency: 'weekly',
      priority: 0.8,
      alternates: languagesOf(path),
    });
  };

  for (const id of EVERGREEN_SERIES_IDS) pushSeries(id);
  for (const list of lists) {
    for (const series of list) pushSeries(series.providerId);
  }

  return [
    {
      url: base,
      changeFrequency: 'daily',
      priority: 1,
      alternates: languagesOf('/'),
    },
    {
      url: `${base}/convertir`,
      changeFrequency: 'monthly',
      priority: 0.9,
      alternates: languagesOf('/convertir'),
    },
    {
      url: `${base}/calculateur`,
      changeFrequency: 'monthly',
      priority: 0.9,
      alternates: languagesOf('/calculateur'),
    },
    {
      url: `${base}/selections`,
      changeFrequency: 'weekly',
      priority: 0.85,
      alternates: languagesOf('/selections'),
    },
    ...hubEntries,
    {
      url: `${base}/parcourir`,
      changeFrequency: 'weekly',
      priority: 0.75,
      alternates: languagesOf('/parcourir'),
    },
    {
      url: `${base}/listes`,
      changeFrequency: 'weekly',
      priority: 0.6,
      alternates: languagesOf('/listes'),
    },
    ...['/mentions', '/confidentialite', '/regles'].map((path) => ({
      url: `${base}${path}`,
      changeFrequency: 'yearly' as const,
      priority: 0.3,
      alternates: languagesOf(path),
    })),
    ...seriesEntries,
  ];
}
