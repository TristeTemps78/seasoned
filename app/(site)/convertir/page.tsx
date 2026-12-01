import type { Metadata } from 'next';
import Link from 'next/link';
import { ForeignImport } from '@/app/components/ForeignImport';
import { DEFAULT_LOCALE, localeTag, t, type Locale, type MessageKey } from '@/lib/i18n';
import { serializeJsonLd } from '@/lib/jsonld';
import { alternatesFor, pathIn } from '@/lib/routes';
import { PRODUCT_NAME, siteUrl } from '@/lib/site';

/**
 * La page qui donne une adresse a l'import.
 *
 * ## Pourquoi elle existe, et pourquoi elle est indexable
 *
 * Un import cache dans la bibliotheque ne sert qu'a ceux qui utilisent deja le produit —
 * c'est-a-dire a personne, quand on cherche precisement a en recruter. Or il existe en
 * ce moment une population qui **tape la question dans un moteur** : TV Time a ferme le
 * 2026-07-15 avec 26,4 millions d'installations.
 *
 * C'est le meme raisonnement que la lecon de la bascule des langues, transpose : **une
 * fonctionnalite sans adresse n'existe pas.** D'ou une page a part, statique, indexable,
 * et redigee pour la question qu'on pose reellement.
 *
 * ⚠️ Contrairement a `/moi`, elle **doit** etre exploree : c'est du contenu, et c'est le
 * seul endroit du site qui reponde a une intention de migration.
 */
export const dynamic = 'force-static';

const COMPARISON_ROWS = ['free', 'portability', 'noAccount', 'bilingual', 'decision'] as const;
const COMPARISON_SERVICES = [
  { id: 'voltface', label: PRODUCT_NAME },
  { id: 'tvtime', label: 'TV Time' },
  { id: 'trakt', label: 'Trakt' },
  { id: 'simkl', label: 'Simkl' },
  { id: 'serializd', label: 'Serializd' },
] as const;

export function convertMetadata(locale: Locale): Metadata {
  const title = t(locale, 'convert.metaTitle');
  const description = t(locale, 'convert.metaDescription');
  const alternates = alternatesFor('/convertir', locale);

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

export function convertJsonLd(locale: Locale) {
  const base = siteUrl();
  const pageUrl = `${base}${pathIn('/convertir', locale)}`;
  const description = t(locale, 'convert.metaDescription');

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: PRODUCT_NAME,
        applicationCategory: 'EntertainmentApplication',
        operatingSystem: 'Web',
        url: pageUrl,
        inLanguage: locale,
        description,
        isAccessibleForFree: true,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'EUR',
        },
      },
      {
        '@type': 'HowTo',
        name: t(locale, 'convert.stepsTitle'),
        description,
        inLanguage: locale,
        step: [
          {
            '@type': 'HowToStep',
            position: 1,
            name: t(locale, 'convert.step1.name'),
            text: t(locale, 'convert.step1.text'),
          },
          {
            '@type': 'HowToStep',
            position: 2,
            name: t(locale, 'convert.step2.name'),
            text: t(locale, 'convert.step2.text'),
          },
          {
            '@type': 'HowToStep',
            position: 3,
            name: t(locale, 'convert.step3.name'),
            text: t(locale, 'convert.step3.text'),
          },
        ],
      },
    ],
  };
}

export const metadata: Metadata = convertMetadata(DEFAULT_LOCALE);

export function ConvertView({ locale }: { readonly locale: Locale }) {
  const jsonLd = convertJsonLd(locale);

  return (
    <div className="text-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <header className="space-y-3">
        <h1 className="page-title">{t(locale, 'convert.title')}</h1>
        <p className="leading-relaxed text-(--color-muted)">{t(locale, 'convert.lede')}</p>
      </header>

      <ForeignImport />

      <section className="space-y-3">
        <h2 className="section-heading">{t(locale, 'convert.stepsTitle')}</h2>
        <ol className="space-y-3 list-decimal list-inside text-sm leading-relaxed text-(--color-muted)">
          <li>
            <strong className="text-(--color-text)">{t(locale, 'convert.step1.name')}</strong> —{' '}
            {t(locale, 'convert.step1.text')}
          </li>
          <li>
            <strong className="text-(--color-text)">{t(locale, 'convert.step2.name')}</strong> —{' '}
            {t(locale, 'convert.step2.text')}
          </li>
          <li>
            <strong className="text-(--color-text)">{t(locale, 'convert.step3.name')}</strong> —{' '}
            {t(locale, 'convert.step3.text')}
          </li>
        </ol>
      </section>

      <section className="space-y-3">
        <h2 className="section-heading">{t(locale, 'convert.compareTitle')}</h2>
        <p className="meta">{t(locale, 'convert.compareIntro')}</p>
        <div className="overflow-x-auto panel">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-(--color-edge)">
                <th scope="col" className="px-3 py-2.5 font-semibold text-(--color-muted)">
                  {t(locale, 'convert.compare.criterion')}
                </th>
                {COMPARISON_SERVICES.map((service) => (
                  <th
                    key={service.id}
                    scope="col"
                    className={`px-3 py-2.5 font-semibold ${
                      service.id === 'voltface' ? 'text-(--color-volt)' : 'text-(--color-text)'
                    }`}
                  >
                    {service.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row} className="border-b border-(--color-edge) last:border-b-0">
                  <th scope="row" className="px-3 py-2.5 font-medium text-(--color-text)">
                    {t(locale, `convert.compare.row.${row}` as MessageKey)}
                  </th>
                  {COMPARISON_SERVICES.map((service) => (
                    <td
                      key={service.id}
                      className={`px-3 py-2.5 ${
                        service.id === 'voltface'
                          ? 'text-(--color-text)'
                          : 'text-(--color-muted)'
                      }`}
                    >
                      {t(locale, `convert.compare.${service.id}.${row}` as MessageKey)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card space-y-2">
        <h2 className="card-title">{t(locale, 'convert.honestTitle')}</h2>
        <p className="text-xs leading-relaxed text-(--color-muted)">
          {t(locale, 'convert.honestBody')}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="card-title">{t(locale, 'convert.mergeTitle')}</h2>
        <p className="text-xs leading-relaxed text-(--color-muted)">
          {t(locale, 'convert.mergeBody')}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="card-title">{t(locale, 'convert.leaveTitle')}</h2>
        <p className="text-xs leading-relaxed text-(--color-muted)">
          {t(locale, 'convert.leaveBody')}{' '}
          <Link className="tap-line underline hover:text-(--color-volt)" href={pathIn('/moi', locale)}>
            {t(locale, 'convert.leaveLink')}
          </Link>
        </p>
      </section>
    </div>
  );
}

export default function ConvertPage() {
  return <ConvertView locale={DEFAULT_LOCALE} />;
}
