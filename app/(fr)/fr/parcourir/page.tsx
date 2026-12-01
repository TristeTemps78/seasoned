import type { Metadata } from 'next';
import { BrowseView, browseMetadata } from '@/app/(site)/parcourir/page';

/** Parcourir, en francais — meme composant, autre langue. */
export const dynamic = 'force-dynamic';

export async function generateMetadata({ searchParams }: {
  readonly searchParams: Promise<{
    readonly genre?: string;
    readonly annees?: string;
    readonly tri?: string;
    readonly etat?: string;
    readonly duree?: string;
    readonly page?: string;
  }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const filtered = Boolean(
    params.genre || params.annees || params.tri || params.etat || params.duree || params.page,
  );
  return browseMetadata('fr', filtered);
}

export default async function FrenchBrowsePage({ searchParams }: {
  readonly searchParams: Promise<{
    readonly genre?: string;
    readonly annees?: string;
    readonly tri?: string;
    readonly etat?: string;
    readonly duree?: string;
    readonly page?: string;
  }>;
}) {
  return <BrowseView params={await searchParams} locale="fr" />;
}
