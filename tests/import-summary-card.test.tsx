import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ImportSummaryCard } from '@/app/components/ImportSummaryCard';
import { LocaleProvider } from '@/app/i18n/LocaleProvider';
import { EN } from '@/lib/i18n/en';
import { FR } from '@/lib/i18n/fr';

describe('ImportSummaryCard', () => {
  const sample = {
    series: 42,
    episodes: 810,
    estimatedMinutes: 810 * 42,
    evenings: 284,
    completed: 19,
    dropped: 4,
    titles: ['Breaking Bad', 'Slow Horses'],
  };

  it('renders export summary metrics and copies share text in English without an account', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    render(
      <LocaleProvider locale="en" messages={EN}>
        <ImportSummaryCard summary={sample} />
      </LocaleProvider>,
    );

    expect(screen.getByRole('heading', { name: /Your export summary/i })).toBeTruthy();
    expect(screen.getByText('42')).toBeTruthy();
    expect(screen.getByText('810')).toBeTruthy();
    expect(screen.getByText(/19 completed · 4 dropped/i)).toBeTruthy();
    expect(screen.getByRole('link', { name: /Open my library/i }).getAttribute('href')).toBe('/moi');

    fireEvent.click(screen.getByRole('button', { name: /Copy summary/i }));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0]?.[0]).toContain('voltface.app/convertir');
    expect(writeText.mock.calls[0]?.[0]).toContain('42');
  });

  it('renders French summary labels and links to /fr/moi', () => {
    render(
      <LocaleProvider locale="fr" messages={FR}>
        <ImportSummaryCard summary={sample} />
      </LocaleProvider>,
    );

    expect(screen.getByRole('heading', { name: /Bilan de ton export/i })).toBeTruthy();
    expect(screen.getByText(/19 terminées · 4 abandonnées/i)).toBeTruthy();
    expect(screen.getByRole('link', { name: /Ouvrir ma bibliothèque/i }).getAttribute('href')).toBe(
      '/fr/moi',
    );
  });
});
