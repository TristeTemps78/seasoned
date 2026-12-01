import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import sitemap from '../app/sitemap';
import { calculatorJsonLd, calculatorMetadata } from '../app/(site)/calculateur/page';
import { setProvider } from '../lib/catalog';
import { EVERGREEN_SERIES_IDS } from '../lib/evergreen-series';
import { serializeJsonLd } from '../lib/jsonld';
import { calculatorPath } from '../lib/routes';
import nextConfig from '../next.config';
import type { CatalogProvider, SeasonDetail, SeriesDetail } from '../src/catalog/provider';
import {
  calculateWatchTime,
  DEFAULT_WATCH_TIME_INPUT,
  MAX_EPISODE_MINUTES,
  MAX_EPISODES,
  MAX_EVENING_MINUTES,
  MAX_EVENINGS_PER_WEEK,
  MIN_EPISODE_MINUTES,
  MIN_EPISODES,
  MIN_EVENING_MINUTES,
  MIN_EVENINGS_PER_WEEK,
  SHOW_PRESETS,
} from '../src/domain/watch-time';
import {
  buildIndexNowPayload,
  extractSitemapUrls,
  INDEXNOW_HOST,
  INDEXNOW_KEY,
  readIndexNowKey,
} from '../scripts/notify-indexnow.mjs';
import { ROOT } from './sources';

function emptyProvider(): CatalogProvider {
  return {
    name: 'stub',
    async search() {
      return [];
    },
    async getSeries(providerId) {
      return {
        providerId,
        title: 'Stub',
        externalIds: { tmdbId: Number(providerId) },
        production: 'ended',
        seasons: [],
      } as SeriesDetail;
    },
    async getSeason(_providerId, seasonNumber) {
      return { seasonNumber, episodes: [] } as SeasonDetail;
    },
    async discover() {
      return [];
    },
    async browse() {
      return [];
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

describe('watch-time calculator domain math', () => {
  it('computes exact default whole-episode runtime, evenings, and calendar duration', () => {
    const out = calculateWatchTime(DEFAULT_WATCH_TIME_INPUT);
    expect(out.totalMinutes).toBe(24 * 45);
    expect(out.totalHours).toBe(18);
    expect(out.remainingMinutes).toBe(0);
    expect(out.episodesPerEvening).toBe(2);
    expect(out.exceedsBudget).toBe(false);
    expect(out.overflowMinutes).toBe(0);
    expect(out.minutesPerEvening).toBe(90);
    expect(out.evenings).toBe(12);
    expect(out.fullWeeks).toBe(3);
    expect(out.extraEvenings).toBe(0);
    expect(out.calendarDays).toBe(21);
  });

  it('uses honest whole-episode math instead of naive totalMinutes / eveningMinutes division', () => {
    // Breaking Bad: 62 x 47 min = 2914 min.
    // Naive division at 90 min/night would say ceil(2914/90) = 33 evenings,
    // but 2 episodes take 94 min (> 90 min), so only 1 whole episode fits per night.
    const tight = calculateWatchTime({
      episodes: 62,
      episodeMinutes: 47,
      eveningMinutes: 90,
      eveningsPerWeek: 4,
    });
    expect(tight.totalHours).toBe(48);
    expect(tight.remainingMinutes).toBe(34);
    expect(tight.episodesPerEvening).toBe(1);
    expect(tight.exceedsBudget).toBe(false);
    expect(tight.evenings).toBe(62);
    expect(tight.fullWeeks).toBe(15);
    expect(tight.extraEvenings).toBe(2);

    // Raising budget to 95 min fits 2 whole episodes per evening (94 min) -> halves evenings.
    const relaxed = calculateWatchTime({
      episodes: 62,
      episodeMinutes: 47,
      eveningMinutes: 95,
      eveningsPerWeek: 4,
    });
    expect(relaxed.episodesPerEvening).toBe(2);
    expect(relaxed.evenings).toBe(31);
    expect(relaxed.fullWeeks).toBe(7);
    expect(relaxed.extraEvenings).toBe(3);
  });

  it('flags when a single episode exceeds the evening budget and counts 1 evening per episode', () => {
    const out = calculateWatchTime({
      episodes: 5,
      episodeMinutes: 65,
      eveningMinutes: 60,
      eveningsPerWeek: 5,
    });
    expect(out.exceedsBudget).toBe(true);
    expect(out.overflowMinutes).toBe(5);
    expect(out.episodesPerEvening).toBe(1);
    expect(out.minutesPerEvening).toBe(65);
    expect(out.evenings).toBe(5);
    expect(out.fullWeeks).toBe(1);
    expect(out.extraEvenings).toBe(0);
  });

  it('caps episodesPerEvening to total episodes when the whole show fits in one evening', () => {
    const out = calculateWatchTime({
      episodes: 2,
      episodeMinutes: 26,
      eveningMinutes: 120,
      eveningsPerWeek: 4,
    });
    expect(out.episodesPerEvening).toBe(2);
    expect(out.evenings).toBe(1);
    expect(out.fullWeeks).toBe(0);
    expect(out.extraEvenings).toBe(1);
    expect(out.calendarDays).toBe(1);
  });

  it('clamps out-of-range and non-finite inputs to safe bounds', () => {
    const low = calculateWatchTime({
      episodes: 0,
      episodeMinutes: 5,
      eveningMinutes: 10,
      eveningsPerWeek: 0,
    });
    expect(low.input).toEqual({
      episodes: MIN_EPISODES,
      episodeMinutes: MIN_EPISODE_MINUTES,
      eveningMinutes: MIN_EVENING_MINUTES,
      eveningsPerWeek: MIN_EVENINGS_PER_WEEK,
    });

    const high = calculateWatchTime({
      episodes: 9999,
      episodeMinutes: 400,
      eveningMinutes: 999,
      eveningsPerWeek: 14,
    });
    expect(high.input).toEqual({
      episodes: MAX_EPISODES,
      episodeMinutes: MAX_EPISODE_MINUTES,
      eveningMinutes: MAX_EVENING_MINUTES,
      eveningsPerWeek: MAX_EVENINGS_PER_WEEK,
    });

    const nanOut = calculateWatchTime({
      episodes: Number.NaN,
      episodeMinutes: Number.POSITIVE_INFINITY,
      eveningMinutes: Number.NaN,
      eveningsPerWeek: Number.NEGATIVE_INFINITY,
    });
    expect(nanOut.input).toEqual(DEFAULT_WATCH_TIME_INPUT);
  });

  it('exposes the 12 iconic show presets with unique evergreen TMDB IDs', () => {
    expect(SHOW_PRESETS).toHaveLength(12);
    const titles = SHOW_PRESETS.map((p) => p.title);
    for (const expected of [
      'Slow Horses',
      'Chernobyl',
      'Severance',
      'The Bear',
      'Dark',
      'Breaking Bad',
      'Succession',
      'The Wire',
      'Stranger Things',
      'Fallout',
      'Shogun',
      'Fleabag',
    ]) {
      expect(titles).toContain(expected);
    }

    const ids = new Set(SHOW_PRESETS.map((p) => p.providerId));
    expect(ids.size).toBe(12);
    for (const preset of SHOW_PRESETS) {
      expect(EVERGREEN_SERIES_IDS).toContain(preset.providerId);
      expect(preset.episodes).toBeGreaterThanOrEqual(MIN_EPISODES);
      expect(preset.episodes).toBeLessThanOrEqual(MAX_EPISODES);
      expect(preset.episodeMinutes).toBeGreaterThanOrEqual(MIN_EPISODE_MINUTES);
      expect(preset.episodeMinutes).toBeLessThanOrEqual(MAX_EPISODE_MINUTES);
    }
  });
});

describe('/calculateur metadata, JSON-LD, routes, redirects, sitemap, and llms.txt', () => {
  it('targets watch-time calculator search intent in EN and FR with reciprocal hreflang', () => {
    expect(calculatorPath('en')).toBe('/calculateur');
    expect(calculatorPath('fr')).toBe('/fr/calculateur');

    const en = calculatorMetadata('en');
    const fr = calculatorMetadata('fr');

    expect(String(en.title)).toMatch(/TV show watch time calculator/i);
    expect(String(en.title)).toMatch(/how many evenings to finish a series/i);
    expect(String(en.description)).toMatch(/watch time calculator/i);
    expect(en.alternates).toEqual({
      canonical: '/calculateur',
      languages: { fr: '/fr/calculateur', en: '/calculateur', 'x-default': '/calculateur' },
    });

    expect(String(fr.title)).toMatch(/Calculateur de durée de série/i);
    expect(String(fr.title)).toMatch(/combien de soirées pour finir une série/i);
    expect(String(fr.description)).toMatch(/calculateur de durée de série/i);
    expect(fr.alternates).toEqual({
      canonical: '/fr/calculateur',
      languages: { fr: '/fr/calculateur', en: '/calculateur', 'x-default': '/calculateur' },
    });
  });

  it('emits safe WebApplication JSON-LD in both locales', () => {
    for (const locale of ['en', 'fr'] as const) {
      const ld = calculatorJsonLd(locale);
      expect(ld['@type']).toBe('WebApplication');
      expect(ld.inLanguage).toBe(locale);
      expect(ld.isAccessibleForFree).toBe(true);
      expect(ld.url).toMatch(locale === 'en' ? /\/calculateur$/ : /\/fr\/calculateur$/);
      expect(() => JSON.parse(serializeJsonLd(ld))).not.toThrow();
    }
  });

  it('keeps both EN and FR calculator pages statically generated', () => {
    const enPage = readFileSync(join(ROOT, 'app', '(site)', 'calculateur', 'page.tsx'), 'utf8');
    const frPage = readFileSync(
      join(ROOT, 'app', '(fr)', 'fr', 'calculateur', 'page.tsx'),
      'utf8',
    );
    expect(enPage).toContain("export const dynamic = 'force-static';");
    expect(frPage).toContain("export const dynamic = 'force-static';");
  });

  it('permanently redirects EN and FR SEO calculator aliases', async () => {
    const redirects = await nextConfig.redirects?.();
    expect(redirects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: '/watch-time-calculator',
          destination: '/calculateur',
          permanent: true,
        }),
        expect.objectContaining({
          source: '/binge-calculator',
          destination: '/calculateur',
          permanent: true,
        }),
        expect.objectContaining({
          source: '/fr/calculateur-duree-serie',
          destination: '/fr/calculateur',
          permanent: true,
        }),
        expect.objectContaining({
          source: '/fr/combien-de-temps',
          destination: '/fr/calculateur',
          permanent: true,
        }),
      ]),
    );
  });

  it('includes /calculateur in sitemap.ts with EN, FR, and x-default alternates', async () => {
    setProvider(emptyProvider());
    const entries = await sitemap();
    const calcEntry = entries.find((e) => e.url.endsWith('/calculateur'));
    expect(calcEntry).toBeDefined();
    expect(calcEntry?.priority).toBe(0.9);
    const langs = calcEntry?.alternates?.languages as Record<string, string> | undefined;
    expect(langs?.['en']).toMatch(/\/calculateur$/);
    expect(langs?.['fr']).toMatch(/\/fr\/calculateur$/);
    expect(langs?.['x-default']).toBe(langs?.['en']);
  });

  it('documents /calculateur and /fr/calculateur in public/llms.txt', () => {
    const llms = readFileSync(join(ROOT, 'public', 'llms.txt'), 'utf8');
    expect(llms).toContain('https://www.voltface.app/calculateur');
    expect(llms).toContain('https://www.voltface.app/fr/calculateur');
  });
});

describe('IndexNow key file and CLI helper', () => {
  it('stores a valid 32-char lowercase hex key file in public/ matching its filename', () => {
    expect(INDEXNOW_KEY).toMatch(/^[a-f0-9]{32}$/);
    const keyPath = join(ROOT, 'public', `${INDEXNOW_KEY}.txt`);
    const content = readFileSync(keyPath, 'utf8').trim();
    expect(content).toBe(INDEXNOW_KEY);
    expect(readIndexNowKey(ROOT)).toBe(INDEXNOW_KEY);
  });

  it('extracts deduplicated same-host URLs from sitemap XML and builds a valid payload', () => {
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
      '  <url>',
      '    <loc>https://www.voltface.app/calculateur</loc>',
      '    <xhtml:link rel="alternate" hreflang="fr" href="https://www.voltface.app/fr/calculateur"/>',
      '    <xhtml:link rel="alternate" hreflang="en" href="https://www.voltface.app/calculateur"/>',
      '  </url>',
      '  <url><loc>https://other.example/ignored</loc></url>',
      '</urlset>',
    ].join('\n');

    const extracted = extractSitemapUrls(xml);
    expect(extracted).toEqual([
      'https://www.voltface.app/calculateur',
      'https://www.voltface.app/fr/calculateur',
    ]);

    const payload = buildIndexNowPayload(['/calculateur', ...extracted]);
    expect(payload).toEqual({
      host: INDEXNOW_HOST,
      key: INDEXNOW_KEY,
      keyLocation: `https://${INDEXNOW_HOST}/${INDEXNOW_KEY}.txt`,
      urlList: [
        'https://www.voltface.app/calculateur',
        'https://www.voltface.app/fr/calculateur',
      ],
    });
  });
});
