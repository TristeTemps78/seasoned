import type { Metadata } from 'next';
import { SelectionHubView, hubMetadata } from '@/app/(site)/selections/[slug]/page';
import { DECISION_HUBS } from '@/lib/hubs';

export const revalidate = 86_400;
export const dynamic = 'force-static';

interface PageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export function generateStaticParams() {
  return DECISION_HUBS.map((hub) => ({ slug: hub.slugs.fr }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return hubMetadata(slug, 'fr');
}

export default async function FrenchSelectionHubPage({ params }: PageProps) {
  const { slug } = await params;
  return <SelectionHubView slug={slug} locale="fr" />;
}
