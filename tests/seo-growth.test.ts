import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import sitemap from '../app/sitemap';
import { convertJsonLd, convertMetadata } from '../app/(site)/convertir/page';
import { seriesMetadata } from '../app/(site)/serie/[id]/page';
import { setProvider } from '../lib/catalog';
import { EVERGREEN_SERIES_IDS } from '../lib/evergreen-series';
import {
  DECISION_HUBS,
  hubAlternates,
  hubBrowseHref,
  hubBySlug,
  hubPath,
  translateHubPath,
} from '../lib/hubs';
import { parseSeriesParam } from '../lib/routes';
import nextConfig from '../next.config';
import { importForeign } from '../src/domain/import';
import {
  EMPTY_JOURNAL,
  serializeJournal,
  setDecision,
  setPosition,
  setSnapshot,
} from '../src/domain/journal';
import type { CatalogProvider, SeriesDetail, SeriesSummary } from '../src/catalog/provider';
import { ROOT } from './sources';

function stubProvider(discoverItems: readonly SeriesSummary[] = []): CatalogProvider {
  return {
    name: 'stub',
    async search() {
      return [];
    },
    async getSeries(providerId) {
      const title = providerId === '95480' ? 'Slow Horses' : 'Breaking Bad';
      return {
        providerId,
        title,
        firstAirDate: new Date('2008-01-20T00:00:00Z'),
        externalIds: { tmdbId: Number(providerId) },
        production: 'ended',
        episodeRunTimeMinutes: 48,
        seasons: [
          {
            seasonNumber: 1,
            episodeCount: 10,
            airDate: new Date('2008-01-20T00:00:00Z'),
          },
          {
            seasonNumber: 2,
            episodeCount: 10,
            airDate: new Date('2009-03-08T00:00:00Z'),
          },
        ],
      } as SeriesDetail;
    },
    async getSeason(_id, seasonNumber) {
      return {
        seasonNumber,
        episodes: Array.from({ length: 10 }, (_, idx) => ({
          seasonNumber,
          episodeNumber: idx + 1,
          runtimeMinutes: 48,
        })),
      };
    },
    async discover() {
      return discoverItems;
    },
    async browse() {
      return discoverItems;
    },
    async personName() {
      return undefined;
    },
    async personCredits() {
      return { cast: [], crew: [] };
    },
    async seriesByCreator() {
      return [];
    },
    async watchOptions() {
      return {};
    },
    async artwork() {
      return { posters: [], backdrops: [] };
    },
    async episodeGroups() {
      return [];
    },
  };
}

afterEach(() => setProvider(undefined));

describe('vercel.json code-only guard', () => {
  it('disables preview deployments on code-only/* branches', () => {
    const raw = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8')) as {
      $schema?: string;
      git?: { deploymentEnabled?: Record<string, boolean> };
    };
    expect(raw.$schema).toBe('https://openapi.vercel.sh/vercel.json');
    expect(raw.git?.deploymentEnabled?.['code-only/*']).toBe(false);
  });
});

describe('evergreen sitemap', () => {
  it('pins evergreen classics + pilots, includes hubs and /parcourir, and omits fake lastModified', async () => {
    setProvider(stubProvider([{ providerId: '999999', title: 'Trending Show' }]));
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);

    // Zero duplicate URLs
    expect(new Set(urls).size).toBe(urls.length);

    // Core SEO routes included
    expect(urls.some((u) => u.endsWith('/convertir'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/parcourir'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/listes'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/selections'))).toBe(true);

    // All 8 decision hubs included with localized FR & EN alternates + x-default
    for (const hub of DECISION_HUBS) {
      const entry = entries.find((e) => e.url.endsWith(hubPath(hub, 'en')));
      expect(entry, `hub ${hub.id} missing from sitemap`).toBeDefined();
      const langs = entry?.alternates?.languages as Record<string, string> | undefined;
      expect(langs?.['en']).toMatch(new RegExp(`${hub.slugs.en}$`));
      expect(langs?.['fr']).toMatch(new RegExp(`/fr/selections/${hub.slugs.fr}$`));
      expect(langs?.['x-default']).toBe(langs?.['en']);
    }

    // Evergreen pinned classics + pilots present (at least 80 unique IDs)
    expect(EVERGREEN_SERIES_IDS.length).toBeGreaterThanOrEqual(80);
    expect(new Set(EVERGREEN_SERIES_IDS).size).toBe(EVERGREEN_SERIES_IDS.length);
    for (const id of ['95480', '42009', '84773', '1396', '1438', '87108', '95396']) {
      expect(urls.some((u) => u.endsWith(`/serie/${id}`))).toBe(true);
    }
    expect(urls.some((u) => u.endsWith('/serie/999999'))).toBe(true);

    // Never emit fake `lastModified: now`
    for (const entry of entries) {
      expect(entry.lastModified).toBeUndefined();
    }
  });
});

describe('decision hubs', () => {
  it('defines 8 hubs with unique localized slugs, reciprocal hreflang, and LanguagePicker mapping', () => {
    expect(DECISION_HUBS).toHaveLength(8);
    const enSlugs = new Set(DECISION_HUBS.map((h) => h.slugs.en));
    const frSlugs = new Set(DECISION_HUBS.map((h) => h.slugs.fr));
    expect(enSlugs.size).toBe(8);
    expect(frSlugs.size).toBe(8);

    for (const hub of DECISION_HUBS) {
      expect(hubBySlug(hub.slugs.en)?.id).toBe(hub.id);
      expect(hubBySlug(hub.slugs.fr)?.id).toBe(hub.id);

      const enAlt = hubAlternates(hub, 'en');
      const frAlt = hubAlternates(hub, 'fr');
      expect(enAlt.canonical).toBe(`/selections/${hub.slugs.en}`);
      expect(frAlt.canonical).toBe(`/fr/selections/${hub.slugs.fr}`);
      expect(enAlt.languages).toEqual(frAlt.languages);
      expect(enAlt.languages['en']).toBe(`/selections/${hub.slugs.en}`);
      expect(enAlt.languages['fr']).toBe(`/fr/selections/${hub.slugs.fr}`);
      expect(enAlt.languages['x-default']).toBe(`/selections/${hub.slugs.en}`);
      expect(enAlt.languages['en-US']).toBeUndefined();
      expect(enAlt.languages['fr-FR']).toBeUndefined();

      expect(translateHubPath(`/selections/${hub.slugs.en}`, 'fr')).toBe(
        `/fr/selections/${hub.slugs.fr}`,
      );
      expect(translateHubPath(`/selections/${hub.slugs.fr}`, 'en')).toBe(
        `/selections/${hub.slugs.en}`,
      );
      expect(hubBrowseHref(hub, 'en')).toContain('/parcourir?');
    }
  });
});

describe('/convertir SEO metadata, redirects, and JSON-LD', () => {
  it('targets TV Time alternative, Trakt, and Simkl in EN and FR metadata with generic hreflang', () => {
    const en = convertMetadata('en');
    const fr = convertMetadata('fr');

    expect(String(en.title)).toMatch(/TV Time alternative/i);
    expect(String(en.title)).toMatch(/Trakt/i);
    expect(String(en.title)).toMatch(/Simkl/i);
    expect(String(en.description)).toMatch(/TV Time/i);
    expect(en.alternates?.languages).toEqual({
      fr: '/fr/convertir',
      en: '/convertir',
      'x-default': '/convertir',
    });

    expect(String(fr.title)).toMatch(/Alternative à TV Time/i);
    expect(String(fr.title)).toMatch(/Trakt/i);
    expect(String(fr.title)).toMatch(/Simkl/i);
    expect(fr.alternates?.canonical).toBe('/fr/convertir');
  });

  it('emits SoftwareApplication and HowTo JSON-LD', () => {
    for (const locale of ['en', 'fr'] as const) {
      const ld = convertJsonLd(locale);
      const types = ld['@graph'].map((node) => node['@type']);
      expect(types).toContain('SoftwareApplication');
      expect(types).toContain('HowTo');
    }
  });

  it('permanently redirects /tv-time-alternative and /fr/alternative-tv-time', async () => {
    const redirects = await nextConfig.redirects?.();
    expect(redirects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: '/tv-time-alternative',
          destination: '/convertir',
          permanent: true,
        }),
        expect.objectContaining({
          source: '/fr/alternative-tv-time',
          destination: '/fr/convertir',
          permanent: true,
        }),
      ]),
    );
  });
});

describe('series page SEO and caching parity', () => {
  it('parses numeric IDs and readable slug URLs while rejecting unsafe strings', () => {
    expect(parseSeriesParam('95480')).toEqual({ id: '95480', hasSlug: false });
    expect(parseSeriesParam('95480-slow-horses')).toEqual({ id: '95480', hasSlug: true });
    expect(parseSeriesParam('1396%2F..%2Fetc')).toBeUndefined();
    expect(parseSeriesParam('slow-horses')).toBeUndefined();
    expect(parseSeriesParam('95480-')).toBeUndefined();
  });

  it('formats English Slow Horses title cleanly without French colon spacing or double colon', async () => {
    setProvider(stubProvider());
    const en = await seriesMetadata('95480', 'en');
    expect(String(en.title)).toBe('Slow Horses: Season 6 episodes and watch time');
    expect(String(en.title)).not.toContain(' : ');
  });

  it('builds search-intent metadata with episode count, watch time, evenings, and status', async () => {
    setProvider(stubProvider());
    const en = await seriesMetadata('1396', 'en');
    const fr = await seriesMetadata('1396', 'fr');

    expect(String(en.title)).toContain('Breaking Bad (2008)');
    expect(String(en.description)).toMatch(/20 episodes/i);
    expect(String(en.description)).toMatch(/16 h/i);
    expect(String(en.description)).toMatch(/8 evenings/i);

    expect(String(fr.title)).toContain('Breaking Bad (2008)');
    expect(String(fr.description)).toMatch(/20 épisodes/i);
    expect(String(fr.description)).toMatch(/8 soirées/i);
  });

  it('keeps identical ISR revalidate and dynamic config on EN and FR series pages, and clean H1', () => {
    const enPage = readFileSync(join(ROOT, 'app', '(site)', 'serie', '[id]', 'page.tsx'), 'utf8');
    const frPage = readFileSync(join(ROOT, 'app', '(fr)', 'fr', 'serie', '[id]', 'page.tsx'), 'utf8');

    expect(enPage).toContain('export const revalidate = 86_400;');
    expect(enPage).toContain("export const dynamic = 'force-static';");
    expect(frPage).toContain('export const revalidate = 86_400;');
    expect(frPage).toContain("export const dynamic = 'force-static';");
    expect(enPage).toContain('<h1 className="hero-title">{detail.title}</h1>');
  });
});

describe('llms.txt', () => {
  it('documents Voltface, TV Time importer, and all EN & FR decision hubs', () => {
    const content = readFileSync(join(ROOT, 'public', 'llms.txt'), 'utf8');
    expect(content).toContain('Voltface');
    expect(content).toContain('/convertir');
    expect(content).toContain('/fr/convertir');
    for (const hub of DECISION_HUBS) {
      expect(content).toContain(hubPath(hub, 'en'));
      expect(content).toContain(hubPath(hub, 'fr'));
    }
  });
});

describe('import summary metrics', () => {
  it('computes series, episodes, watch time, evenings, completed and dropped counts', () => {
    const now = new Date('2026-09-01T12:00:00Z');
    const csv = [
      'title,tmdb_id,season,episode,episodes_watched,status',
      'Breaking Bad,1396,5,16,62,completed',
      'Dexter,1405,5,1,49,dropped',
    ].join('\n');

    const out = importForeign(csv, EMPTY_JOURNAL, now);
    expect(out.summary.series).toBe(2);
    expect(out.summary.episodes).toBe(111);
    expect(out.summary.estimatedMinutes).toBe(111 * 42);
    expect(out.summary.evenings).toBe(Math.round((111 * 42) / 120));
    expect(out.summary.completed).toBe(1);
    expect(out.summary.dropped).toBe(1);
    expect(out.summary.titles).toEqual(['Breaking Bad', 'Dexter']);

    // Also works for native Voltface export
    let j = setSnapshot(EMPTY_JOURNAL, 'tmdb:1396', { title: 'Breaking Bad' }, now);
    j = setPosition(j, 'tmdb:1396', 5, 16, now);
    j = setDecision(j, 'tmdb:1396', 'completed', now);
    const nativeOut = importForeign(serializeJournal(j), EMPTY_JOURNAL, now);
    expect(nativeOut.source).toBe('voltface');
    expect(nativeOut.summary.series).toBe(1);
    expect(nativeOut.summary.completed).toBe(1);
    expect(nativeOut.summary.dropped).toBe(0);
  });
});
