import type { Metadata } from 'next';
import {
  SelectionsDirectoryView,
  selectionsDirectoryMetadata,
} from '@/app/(site)/selections/page';

export const dynamic = 'force-static';
export const revalidate = 86_400;

export const metadata: Metadata = selectionsDirectoryMetadata('fr');

export default function FrenchSelectionsDirectoryPage() {
  return <SelectionsDirectoryView locale="fr" />;
}
