import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { WatchTimeCalculator } from '@/app/components/WatchTimeCalculator';
import { LocaleProvider } from '@/app/i18n/LocaleProvider';
import { EN } from '@/lib/i18n/en';
import { FR } from '@/lib/i18n/fr';

describe('WatchTimeCalculator UI', () => {
  it('loads a show preset, updates whole-episode math, links to its dossier, and copies summary in EN', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    render(
      <LocaleProvider locale="en" messages={EN}>
        <WatchTimeCalculator />
      </LocaleProvider>,
    );

    // Default calculation: 24 ep x 45 min, 90 min evening, 4/wk -> 18h, 2 episodes, 12 evenings, 3 weeks
    expect(screen.getByText('18h')).toBeTruthy();
    expect(screen.getByText('12 evenings')).toBeTruthy();

    // Select Chernobyl preset (5 ep x 65 min)
    fireEvent.click(screen.getByRole('button', { name: /Chernobyl/i }));
    expect(screen.getByText('5h 25m')).toBeTruthy();
    expect(screen.getByText('5 evenings')).toBeTruthy();

    // Direct dossier links point to /serie/87108
    const dossierLinks = screen.getAllByRole('link', { name: /Open the Chernobyl dossier/i });
    expect(dossierLinks.length).toBeGreaterThanOrEqual(1);
    for (const link of dossierLinks) {
      expect(link.getAttribute('href')).toBe('/serie/87108');
    }

    // Lower evening budget to 60 min -> single 65 min episode exceeds budget by 5 min
    fireEvent.click(screen.getByRole('button', { name: '60 min' }));
    expect(
      screen.getByText(/exceeds your 60 min evening budget by 5 min/i),
    ).toBeTruthy();

    // Copy calculation includes show title and canonical URL
    fireEvent.click(screen.getByRole('button', { name: /Copy calculation/i }));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0]?.[0]).toContain('Chernobyl');
    expect(writeText.mock.calls[0]?.[0]).toContain('https://www.voltface.app/calculateur');
  });

  it('renders in French with localized preset dossier links and copies FR URL', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    render(
      <LocaleProvider locale="fr" messages={FR}>
        <WatchTimeCalculator />
      </LocaleProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Slow Horses/i }));
    const dossierLinks = screen.getAllByRole('link', { name: /Ouvrir la fiche Slow Horses/i });
    expect(dossierLinks[0]?.getAttribute('href')).toBe('/fr/serie/95480');

    fireEvent.click(screen.getByRole('button', { name: /Copier le calcul/i }));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0]?.[0]).toContain('Slow Horses');
    expect(writeText.mock.calls[0]?.[0]).toContain('https://www.voltface.app/fr/calculateur');
  });
});
