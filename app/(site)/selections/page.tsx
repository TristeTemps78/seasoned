import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/app/components/PageHeader';
import { DEFAULT_LOCALE, localeTag, t, type Locale, type MessageKey } from '@/lib/i18n';
import { DECISION_HUBS, hubPath } from '@/lib/hubs';
import { serializeJsonLd } from '@/lib/jsonld';
import { alternatesFor, pathIn } from '@/lib/routes';
import { PRODUCT_NAME, siteUrl } from '@/lib/site';

export const dynamic = 'force-static';
export const revalidate = 86_400;

export function selectionsDirectoryMetadata(locale: Locale): Metadata {
  const title = t(locale, 'hubs.directoryTitle');
  const description = t(locale, 'hubs.directoryLede');
  const alternates = alternatesFor('/selections', locale);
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

export const metadata: Metadata = selectionsDirectoryMetadata(DEFAULT_LOCALE);

export function SelectionsDirectoryView({ locale }: { readonly locale: Locale }) {
  const base = siteUrl();
  const pageUrl = `${base}${pathIn('/selections', locale)}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: t(locale, 'hubs.directoryTitle'),
    description: t(locale, 'hubs.directoryLede'),
    url: pageUrl,
    inLanguage: locale,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: DECISION_HUBS.length,
      itemListElement: DECISION_HUBS.map((hub, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: t(locale, `hub.${hub.id}.title` as MessageKey),
        url: `${base}${hubPath(hub, locale)}`,
      })),
    },
  };

  return (
    <div className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <PageHeader
        title={t(locale, 'hubs.directoryTitle')}
        lede={t(locale, 'hubs.directoryLede')}
      />

      <ul className="grid gap-4 sm:grid-cols-2">
        {DECISION_HUBS.map((hub) => (
          <li key={hub.id} className="card space-y-2">
            <h2 className="card-title">
              <Link
                href={hubPath(hub, locale)}
                className="transition-colors hover:text-(--color-volt)"
              >
                {t(locale, `hub.${hub.id}.label` as MessageKey)}
              </Link>
            </h2>
            <p className="meta">{t(locale, `hub.${hub.id}.lede` as MessageKey)}</p>
          </li>
        ))}
      </ul>

      <p>
        <Link href={pathIn('/parcourir', locale)} className="btn">
          {t(locale, 'home.browse')}
        </Link>
      </p>
    </div>
  );
}

export default function SelectionsDirectoryPage() {
  return <SelectionsDirectoryView locale={DEFAULT_LOCALE} />;
}
