import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/app/components/PageHeader';
import { WatchTimeCalculator } from '@/app/components/WatchTimeCalculator';
import { DEFAULT_LOCALE, localeTag, t, type Locale } from '@/lib/i18n';
import { serializeJsonLd } from '@/lib/jsonld';
import { alternatesFor, calculatorPath, pathIn } from '@/lib/routes';
import { PRODUCT_NAME, siteUrl } from '@/lib/site';

export const dynamic = 'force-static';

export function calculatorMetadata(locale: Locale): Metadata {
  const title = t(locale, 'calc.metaTitle');
  const description = t(locale, 'calc.metaDescription');
  const alternates = alternatesFor('/calculateur', locale);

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

export function calculatorJsonLd(locale: Locale) {
  const base = siteUrl();
  const pageUrl = `${base}${calculatorPath(locale)}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: `${PRODUCT_NAME} — ${t(locale, 'nav.calculator')}`,
    applicationCategory: 'EntertainmentApplication',
    operatingSystem: 'Web',
    url: pageUrl,
    inLanguage: locale,
    description: t(locale, 'calc.metaDescription'),
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'EUR',
    },
  };
}

export const metadata: Metadata = calculatorMetadata(DEFAULT_LOCALE);

export function CalculatorView({ locale }: { readonly locale: Locale }) {
  const jsonLd = calculatorJsonLd(locale);

  return (
    <div className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <PageHeader title={t(locale, 'calc.title')} lede={t(locale, 'calc.lede')} />

      <WatchTimeCalculator />

      <section className="card space-y-3">
        <h2 className="card-title">{t(locale, 'calc.method.title')}</h2>
        <p className="prose-note">{t(locale, 'calc.method.body')}</p>
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          <Link
            href={pathIn('/selections', locale)}
            className="meta tap-line hover:text-(--color-text)"
          >
            {t(locale, 'calc.links.selections')}
          </Link>
          <Link
            href={pathIn('/convertir', locale)}
            className="meta tap-line hover:text-(--color-text)"
          >
            {t(locale, 'calc.links.convert')}
          </Link>
        </p>
      </section>
    </div>
  );
}

export default function CalculatorPage() {
  return <CalculatorView locale={DEFAULT_LOCALE} />;
}
