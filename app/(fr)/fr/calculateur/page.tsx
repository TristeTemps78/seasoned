import type { Metadata } from 'next';
import { CalculatorView, calculatorMetadata } from '@/app/(site)/calculateur/page';

export const dynamic = 'force-static';

export const metadata: Metadata = calculatorMetadata('fr');

export default function FrenchCalculatorPage() {
  return <CalculatorView locale="fr" />;
}
