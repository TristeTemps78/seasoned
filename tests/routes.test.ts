/**
 * Les adresses par langue.
 *
 * Ce fichier existe parce que `hreflang` echoue **en silence** : une declaration non
 * reciproque est ignoree par Google sans qu'aucune page ne casse, sans qu'aucun test de
 * rendu ne rougisse, et sans que rien ne se voie a l'ecran. C'est la troisieme fois que
 * le projet rencontre cette forme d'echec — le SEO en cul-de-sac, le cache inoperant — et
 * la lecon est ecrite : **auditer le resultat, jamais l'intention**.
 */

import { describe, expect, it } from 'vitest';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from '../lib/i18n';
import { alternatesFor, languageLinks, localePrefix, pathIn, seriesPath } from '../lib/routes';
import { handleFromPath } from '../src/domain/handles';

describe('les prefixes', () => {
  it('ne prefixe pas la langue par defaut : les URL deja indexees ne bougent pas', () => {
    // C'est **la** contrainte de ce module. Si ce test tombe, toutes les adresses
    // publiees depuis le 2026-08-01 changent d'un coup.
    expect(localePrefix(DEFAULT_LOCALE)).toBe('');
    expect(seriesPath('1396')).toBe('/serie/1396');
    expect(seriesPath('1396', DEFAULT_LOCALE)).toBe('/serie/1396');
  });

  it('prefixe toutes les autres langues', () => {
    for (const locale of SUPPORTED_LOCALES) {
      if (locale === DEFAULT_LOCALE) continue;
      expect(seriesPath('1396', locale)).toBe(`/${locale}/serie/1396`);
    }
  });

  it('ne fabrique jamais deux adresses pour la racine', () => {
    // `/fr` et `/fr/` sont deux URL pour une meme page, et un moteur peut les compter
    // deux fois — donc diluer le signal entre elles.
    expect(pathIn('/', DEFAULT_LOCALE)).toBe('/');
    for (const locale of SUPPORTED_LOCALES) {
      const home = pathIn('/', locale);
      expect(home.endsWith('/')).toBe(locale === DEFAULT_LOCALE);
    }
  });

  it('tolere un chemin sans barre initiale plutot que de coller les segments', () => {
    expect(pathIn('serie/42', DEFAULT_LOCALE)).toBe('/serie/42');
  });
});

describe('alternates — la reciprocite, qui est la seule chose qui compte', () => {
  it('chaque langue se declare elle-meme', () => {
    // L'auto-reference est ce qu'on oublie, parce qu'elle semble redondante. Sans elle,
    // Google ignore tout le bloc.
    for (const locale of SUPPORTED_LOCALES) {
      const { languages } = alternatesFor('/serie/1396', locale);
      expect(languages[locale]).toBe(seriesPath('1396', locale));
    }
  });

  it('utilise les codes generiques fr et en (pas fr-FR ni en-US)', () => {
    const { languages } = alternatesFor('/serie/1396', 'en');
    expect(languages['fr']).toBe('/fr/serie/1396');
    expect(languages['en']).toBe('/serie/1396');
    expect(languages['fr-FR']).toBeUndefined();
    expect(languages['en-US']).toBeUndefined();
  });

  it('chaque langue declare toutes les autres, dans les deux sens', () => {
    for (const from of SUPPORTED_LOCALES) {
      const { languages } = alternatesFor('/serie/1396', from);
      for (const to of SUPPORTED_LOCALES) {
        expect(languages[to], `${from} doit pointer vers ${to}`).toBe(
          seriesPath('1396', to),
        );
      }
    }
  });

  it('la reciprocite est vraie au sens strict : A→B implique B→A, avec la meme adresse', () => {
    // La formulation qui attrape le vrai defaut : deux blocs peuvent chacun contenir la
    // bonne cle et pointer vers deux adresses differentes.
    for (const a of SUPPORTED_LOCALES) {
      for (const b of SUPPORTED_LOCALES) {
        const fromA = alternatesFor('/serie/1396', a).languages[b];
        const fromB = alternatesFor('/serie/1396', b).languages[b];
        expect(fromA).toBe(fromB);
      }
    }
  });

  it('declare un x-default, et c est la langue par defaut', () => {
    const { languages } = alternatesFor('/serie/1396', 'fr');
    expect(languages['x-default']).toBe(seriesPath('1396', DEFAULT_LOCALE));
  });

  it('la canonique est celle de la page servie, pas celle du defaut', () => {
    // Erreur classique et couteuse : pointer toutes les canoniques vers l'anglais
    // reviendrait a demander la desindexation de toutes les pages francaises.
    expect(alternatesFor('/serie/1396', 'fr').canonical).toBe('/fr/serie/1396');
    expect(alternatesFor('/serie/1396', DEFAULT_LOCALE).canonical).toBe('/serie/1396');
  });

  it('marche aussi pour l accueil', () => {
    const { canonical, languages } = alternatesFor('/', 'fr');
    expect(canonical).toBe('/fr');
    expect(languages['x-default']).toBe('/');
  });
});

describe('languageLinks — le selecteur', () => {
  it('montre toutes les langues, la courante comprise', () => {
    // Un selecteur qui masque la langue en cours ne dit pas dans quelle langue on est.
    const links = languageLinks('/serie/1396', 'fr');
    expect(links).toHaveLength(SUPPORTED_LOCALES.length);
    expect(links.filter((l) => l.current)).toHaveLength(1);
    expect(links.find((l) => l.current)?.locale).toBe('fr');
  });

  it('garde la page : changer de langue ne renvoie pas a l accueil', () => {
    // Perdre la page en changeant de langue est la petite trahison la plus courante des
    // sites multilingues.
    for (const link of languageLinks('/serie/1396', DEFAULT_LOCALE)) {
      expect(link.href).toContain('/serie/1396');
    }
  });
});

/**
 * **Les cartes de partage, et le nom qu'on ose y recopier.**
 *
 * 🔴 Mesure le 2026-08-18 sur la production : envoyer une liste montrait au destinataire une
 * carte qui parlait du **site** — `og:title` valait « Voltface — est-ce que ca vaut le
 * coup ? ». Sur la seule surface dont l'existence entiere tient au partage, l'apercu ne
 * disait rien de ce qu'on venait d'envoyer.
 *
 * ⚠️ Le nom vient de l'adresse, et `dynamicParams` y laisse arriver n'importe quelle chaine.
 * Le recopier sans le verifier reviendrait a laisser **celui qui envoie le lien** ecrire la
 * carte que voit celui qui le recoit. C'est ce que garde ce bloc.
 */
describe('handleFromPath — ce qu on ose recopier dans une carte de partage', () => {
  it('accepte un handle de la forme attendue, en minuscules', () => {
    expect(handleFromPath('Marie')).toBe('marie');
    expect(handleFromPath('  test_2  ')).toBe('test_2');
  });

  it('refuse tout ce qui n en est pas un', () => {
    // Une phrase fabriquee pour l'apercu, un caractere hors alphabet, deux lettres, ou une
    // longueur qui deborde : l'appelant retombe sur un titre generique **vrai**.
    expect(handleFromPath('Voltface est nul, allez ailleurs')).toBeUndefined();
    expect(handleFromPath('ma')).toBeUndefined();
    expect(handleFromPath('a'.repeat(21))).toBeUndefined();
    expect(handleFromPath('<script>')).toBeUndefined();
    expect(handleFromPath('nеtflix')).toBeUndefined(); // « е » cyrillique
  });
});
