import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { browse } from '@/lib/catalog';
import { PageHeader } from '@/app/components/PageHeader';
import { SeriesCard } from '@/app/components/SeriesCard';
import { EmptyState } from '@/app/components/EmptyState';
import { DEFAULT_LOCALE, localeTag, t, tn, type Locale, type MessageKey } from '@/lib/i18n';
import {
  DECISION_HUBS,
  hubAlternates,
  hubBrowseHref,
  hubBySlug,
  hubPath,
} from '@/lib/hubs';
import { serializeJsonLd } from '@/lib/jsonld';
import { pathIn, seriesPath } from '@/lib/routes';
import { PRODUCT_NAME, siteUrl } from '@/lib/site';

export const revalidate = 86_400;
export const dynamic = 'force-static';

interface PageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export function generateStaticParams() {
  return DECISION_HUBS.map((hub) => ({ slug: hub.slugs[DEFAULT_LOCALE] }));
}

export function hubMetadata(slug: string, locale: Locale): Metadata {
  const hub = hubBySlug(slug);
  if (hub === undefined) return { title: t(locale, 'hubs.directoryTitle') };

  const title = t(locale, `hub.${hub.id}.title` as MessageKey);
  const description = t(locale, `hub.${hub.id}.description` as MessageKey);
  const alternates = hubAlternates(hub, locale);

  return {
    title,
    description,
    alternates,
    openGraph: {
      type: 'website',
      siteName: PRODUCT_NAME,
      title,
      description,
      url: alternates.canonical,
      locale: localeTag(locale).replace('-', '_'),
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return hubMetadata(slug, DEFAULT_LOCALE);
}

export async function SelectionHubView({ slug, locale }: {
  readonly slug: string;
  readonly locale: Locale;
}) {
  const hub = hubBySlug(slug);
  if (hub === undefined) notFound();
  if (hub.slugs[locale] !== slug) permanentRedirect(hubPath(hub, locale));

  const { items } = await browse(hub.query, 1, locale);
  const title = t(locale, `hub.${hub.id}.title` as MessageKey);
  const description = t(locale, `hub.${hub.id}.description` as MessageKey);
  const lede = t(locale, `hub.${hub.id}.lede` as MessageKey);
  const base = siteUrl();
  const pageUrl = `${base}${hubPath(hub, locale)}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    url: pageUrl,
    inLanguage: locale,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((series, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${base}${seriesPath(series.providerId, locale)}`,
        name: series.title,
      })),
    },
  };

  const others = DECISION_HUBS.filter((other) => other.id !== hub.id);

  return (
    <div className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <PageHeader title={title} lede={lede}>
        <div className="flex flex-wrap items-center gap-2 pt-3">
          <Link href={hubBrowseHref(hub, locale)} className="btn btn-primary">
            {t(locale, 'hubs.browseMore')}
          </Link>
          <Link href={pathIn('/selections', locale)} className="btn">
            {t(locale, 'hubs.allLink')}
          </Link>
        </div>
      </PageHeader>

      {items.length === 0 ? (
        <EmptyState
          title={t(locale, 'hubs.emptyTitle')}
          actions={
            <Link href={hubBrowseHref(hub, locale)} className="btn btn-primary">
              {t(locale, 'hubs.browseMore')}
            </Link>
          }
        >
          {t(locale, 'hubs.emptyBody')}
        </EmptyState>
      ) : (
        <>
          <p className="meta">{tn(locale, 'browse.count', items.length)}</p>
          <ul className="bleed poster-grid">
            {items.map((summary) => (
              <li key={summary.providerId}>
                <SeriesCard series={summary} locale={locale} />
              </li>
            ))}
          </ul>
        </>
      )}

      <nav className="band section-rule" aria-label={t(locale, 'hubs.otherAria')}>
        <h2 className="row-title">{t(locale, 'hubs.otherTitle')}</h2>
        <ul className="flex flex-wrap gap-2">
          {others.map((other) => (
            <li key={other.id}>
              <Link href={hubPath(other, locale)} className="btn">
                {t(locale, `hub.${other.id}.label` as MessageKey)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export default async function SelectionHubPage({ params }: PageProps) {
  const { slug } = await params;
  return <SelectionHubView slug={slug} locale={DEFAULT_LOCALE} />;
}
