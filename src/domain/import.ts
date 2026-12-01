/**
 * Reprendre ce qu'on a ailleurs.
 *
 * ## Le fait qui rend ce module urgent
 *
 * **La saisie manuelle est la cause n°1 d'abandon** des trackers.
 * Et TV Time est mort le 2026-07-15 avec 26,4 millions d'installations. Il y a
 * donc, en ce moment meme, une population qui cherche ou remettre son historique, et a
 * qui l'on demanderait sinon de ressaisir dix ans de series a la main.
 *
 * ## ⚠️ Pourquoi ce module ne connait AUCUN format nommement
 *
 * Le reflexe serait d'ecrire un lecteur « Trakt », un lecteur « Simkl », un lecteur
 * « TV Time ». C'est refuse ici, pour une raison que ce projet a deja payee :
 *
 * > **Une fixture ecrite de memoire decrit l'API dont on se souvient, pas celle qui
 * > existe** (dette D10). C'est ce qui a fait afficher « Engagement »
 * > sur zero serie pendant des semaines.
 *
 * Or je n'ai vu aucun de ces exports. TV Time a **ferme** — on ne peut plus en obtenir
 * un. Ecrire `readTraktExport()` reviendrait a inventer un format, a le tester contre
 * ma propre invention, et a annoncer un import qui echouerait au premier fichier reel.
 * Annoncer un format qu'on ne sait pas lire est la meme faute que promettre une langue
 * qu'on ne sert pas.
 *
 * **La sortie est structurelle plutot que nominale** : on ne cherche pas *un format*, on
 * cherche **des identifiants TMDB** la ou ils se trouvent, quelle que soit la forme du
 * document. Cela marche sur des exports qu'on n'a jamais vus — ce qui est precisement le
 * probleme a resoudre — et cela ne peut pas mentir sur ce qu'on sait faire.
 *
 * ## Et ce qu'on ne sait pas faire, on le dit
 *
 * Une ligne sans identifiant TMDB n'est **pas** reprise. La resoudre demanderait une
 * recherche par titre, donc un appel reseau par serie : a deux cents series et cent
 * mille utilisateurs, c'est le cout par utilisateur que interdit — et
 * la resolution par titre se trompe (les remakes portent le meme nom). {@link
 * ImportOutcome} compte donc explicitement ce qui n'est pas passe : un import muet sur
 * la moitie du fichier serait pire qu'un refus.
 *
 * Module pur : ni reseau, ni horloge implicite.
 */

import {
  asImported,
  completionCount,
  EMPTY_JOURNAL,
  journalKey,
  mergeJournals,
  parseJournal,
  seriesEntries,
  setPosition,
  setSeasonRating,
  setSnapshot,
  setWanted,
  type Journal,
} from './journal';
import { buildTally } from './tally';
import { ALL_STARS, type Stars } from './types';

/** Default average episode length in minutes when an export omits runtime data. */
const DEFAULT_EPISODE_MINUTES = 42;
/** Standard two-hour evening block for estimating evenings watched. */
const MINUTES_PER_EVENING = 120;

export interface ImportSummary {
  readonly series: number;
  readonly episodes: number;
  readonly estimatedMinutes: number;
  readonly evenings: number;
  readonly completed: number;
  readonly dropped: number;
  readonly titles: readonly string[];
}

const EMPTY_SUMMARY: ImportSummary = {
  series: 0,
  episodes: 0,
  estimatedMinutes: 0,
  evenings: 0,
  completed: 0,
  dropped: 0,
  titles: [],
};

/** D'ou vient ce que l'on vient de lire. */
export type ImportSource =
  /**
   * Notre propre export : le seul format dont on garantisse tout.
   *
   * Discriminant **interne** : il n'est jamais ecrit dans le fichier exporte
   * (`serializeJournal` ne serialise que la version et les entrees). Le renommer avec le
   * produit ne rend donc illisible aucun export deja telecharge.
   */
  | 'voltface'
  /** Un JSON tiers dans lequel on a trouve des identifiants. */
  | 'json'
  /** Un tableau a colonnes. */
  | 'csv'
  /** Rien d'exploitable. */
  | 'unreadable';

export interface ImportOutcome {
  readonly journal: Journal;
  readonly source: ImportSource;
  /** Series effectivement reprises. */
  readonly imported: number;
  /**
   * Entrees reconnues comme des series mais **sans identifiant TMDB**.
   *
   * Ce chiffre est la partie honnete du rapport : c'est ce que l'on n'a pas su
   * reprendre, et l'interface doit le dire.
   */
  readonly skipped: number;
  /**
   * **Lesquelles**, quand l'export les nommait.
   *
   * 🔴 Le nombre etait affiche depuis toujours, jamais les noms — or la regle du projet est
   * *on signale, on ne repare jamais en silence*, et « 12 series n'ont pas ete reprises »
   * est un silence poli : personne ne peut rattraper a la main ce qu'il ne sait pas nommer.
   * Le titre etait deja lu par le parcours ({@link Found.title}) et simplement jete.
   *
   * ⚠️ **Bornee a cinquante et dedoublonnee.** Ces exports repetent une serie une fois par
   * episode ; sans borne, un fichier de dix mille lignes rendrait une liste illisible qui
   * ne servirait plus a rien. Ce qui compte est de pouvoir en retrouver quelques-unes, pas
   * d'auditer un fichier.
   */
  readonly missed: readonly string[];
  readonly summary: ImportSummary;
}

/** Les cles ou un identifiant TMDB se cache, tous exports confondus. */
const TMDB_KEYS = ['tmdb', 'tmdb_id', 'tmdbid', 'themoviedb', 'themoviedb_id'];

/**
 * Indices qu'un noeud parle d'une **serie** et non d'un film.
 *
 * Sans ce filtre, l'export d'un service qui melange les deux deposerait cinq cents
 * films dans une bibliotheque de series. Un identifiant TMDB de film et de serie sont
 * indistinguables — seul le contexte tranche, et quand il ne tranche pas, on s'abstient.
 */
const SHOW_HINTS = ['show', 'serie', 'series', 'tv', 'season', 'episode'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Un entier positif, quelle que soit la facon dont il a ete ecrit. */
function toPositiveInt(value: unknown): number | undefined {
  const parsed =
    typeof value === 'number' ? value : typeof value === 'string' ? Number(value.trim()) : Number.NaN;
  if (!Number.isFinite(parsed) || parsed <= 0) return undefined;
  return Math.trunc(parsed);
}

/**
 * Une note ramenee sur notre echelle en demi-etoiles.
 *
 * Les services notent sur 10 (Trakt, IMDb), sur 5 (Letterboxd), parfois sur 100. On
 * deduit l'echelle de la valeur elle-meme, faute de la connaitre : au-dessus de 5, c'est
 * forcement une echelle plus large. Une note douteuse est **ecartee** — inventer un
 * jugement serait pire que ne pas en avoir.
 */
export function toStars(value: unknown, scaleHint?: number): Stars | undefined {
  const raw = typeof value === 'number' ? value : typeof value === 'string' ? Number(value.trim()) : Number.NaN;
  if (!Number.isFinite(raw) || raw <= 0) return undefined;

  const scale = scaleHint ?? (raw > 10 ? 100 : raw > 5 ? 10 : 5);
  const onFive = (raw / scale) * 5;
  // Au demi-cran le plus proche, qui est l'unite de notre echelle.
  const snapped = Math.round(onFive * 2) / 2;
  return ALL_STARS.find((star) => star === snapped);
}

/** Le titre d'un noeud, sous l'un ou l'autre de ses noms usuels. */
function titleOf(node: Record<string, unknown>): string | undefined {
  for (const key of ['title', 'name', 'series_title', 'show_title']) {
    const value = node[key];
    if (typeof value === 'string' && value.trim().length > 0) return value.trim();
  }
  return undefined;
}

/** L'identifiant TMDB d'un noeud, directement ou dans un sous-objet `ids`. */
function tmdbIdOf(node: Record<string, unknown>): number | undefined {
  for (const key of TMDB_KEYS) {
    const found = toPositiveInt(node[key]);
    if (found !== undefined) return found;
  }
  const ids = node['ids'];
  if (isRecord(ids)) {
    for (const key of TMDB_KEYS) {
      const found = toPositiveInt(ids[key]);
      if (found !== undefined) return found;
    }
  }
  return undefined;
}

/** Ce noeud, ou son contexte, parle-t-il d'une serie ? */
function looksLikeShow(node: Record<string, unknown>, path: string): boolean {
  const haystack = `${path} ${Object.keys(node).join(' ')}`.toLowerCase();
  if (SHOW_HINTS.some((hint) => haystack.includes(hint))) return true;
  const type = node['type'];
  return typeof type === 'string' && SHOW_HINTS.includes(type.toLowerCase());
}

/** Une serie reconnue dans un document, quelle qu'en soit la forme. */
interface Found {
  readonly tmdbId?: number;
  readonly title?: string;
  readonly seasonNumber?: number;
  readonly episodeNumber?: number;
  readonly episodesWatched?: number;
  readonly runtimeMinutes?: number;
  readonly status?: 'completed' | 'dropped';
  readonly stars?: Stars;
}

/**
 * Parcourt un document JSON quelconque et releve tout ce qui ressemble a une serie.
 *
 * La profondeur est bornee : un document circulaire ou absurdement imbrique ne doit pas
 * faire tourner le navigateur indefiniment sur un fichier qu'on n'a pas ecrit.
 */
function scan(value: unknown, path: string, found: Found[], depth = 0): void {
  if (depth > 8 || found.length > 5000) return;

  if (Array.isArray(value)) {
    for (const item of value) scan(item, path, found, depth + 1);
    return;
  }
  if (!isRecord(value)) return;

  // Un noeud « show » imbrique porte souvent l'identifiant, le parent portant la note
  // et la position. On fusionne donc les deux niveaux plutot que de choisir.
  const nested = isRecord(value['show']) ? (value['show'] as Record<string, unknown>) : undefined;
  const merged: Record<string, unknown> = nested !== undefined ? { ...nested, ...value } : value;

  const tmdbId = tmdbIdOf(merged) ?? (nested !== undefined ? tmdbIdOf(nested) : undefined);
  const title = titleOf(merged) ?? (nested !== undefined ? titleOf(nested) : undefined);

  if ((tmdbId !== undefined || title !== undefined) && looksLikeShow(merged, path)) {
    found.push({
      ...(tmdbId !== undefined ? { tmdbId } : {}),
      ...(title !== undefined ? { title } : {}),
      ...pickPosition(merged),
      ...pickRating(merged),
      ...pickStats(merged),
    });
    // On ne redescend pas dans un noeud deja pris : ses sous-objets decriraient la
    // meme serie, et on la compterait deux fois.
    return;
  }

  for (const [key, child] of Object.entries(value)) {
    scan(child, `${path}.${key}`, found, depth + 1);
  }
}

function pickPosition(node: Record<string, unknown>): Partial<Found> {
  const seasonNumber = toPositiveInt(node['season'] ?? node['season_number'] ?? node['seasonNumber']);
  const episodeNumber = toPositiveInt(node['episode'] ?? node['episode_number'] ?? node['episodeNumber']);
  return {
    ...(seasonNumber !== undefined ? { seasonNumber } : {}),
    ...(episodeNumber !== undefined ? { episodeNumber } : {}),
  };
}

function pickRating(node: Record<string, unknown>): Partial<Found> {
  const stars = toStars(node['rating'] ?? node['score'] ?? node['user_rating'] ?? node['my_rating']);
  return stars !== undefined ? { stars } : {};
}

function parseWatchStatus(value: unknown): 'completed' | 'dropped' | undefined {
  if (typeof value !== 'string') return undefined;
  const normalized = value
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  if (['completed', 'complete', 'finished', 'watched', 'ended', 'terminee'].includes(normalized)) {
    return 'completed';
  }
  if (['dropped', 'abandoned', 'stopped', 'abandonnee'].includes(normalized)) {
    return 'dropped';
  }
  return undefined;
}

function pickStats(node: Record<string, unknown>): Partial<Found> {
  const episodesWatched = toPositiveInt(
    node['episodes_watched'] ?? node['watched_episodes'] ?? node['episodesWatched'] ?? node['plays'],
  );
  const runtimeMinutes = toPositiveInt(
    node['runtime'] ?? node['runtime_minutes'] ?? node['runtimeMinutes'] ?? node['episode_runtime'],
  );
  const status = parseWatchStatus(
    node['watch_status'] ?? node['user_status'] ?? node['decision'] ?? node['list'] ?? node['state'] ?? node['status'],
  );
  return {
    ...(episodesWatched !== undefined ? { episodesWatched } : {}),
    ...(runtimeMinutes !== undefined ? { runtimeMinutes } : {}),
    ...(status !== undefined ? { status } : {}),
  };
}

/**
 * Lit un tableau a colonnes.
 *
 * Analyseur volontairement minimal, mais qui traite le cas qui casse tout : **les
 * champs entre guillemets contenant une virgule**. Un titre comme « Truth, Justice »
 * decalerait sinon toutes les colonnes suivantes, et l'import serait faux sans etre
 * vide — le pire des deux mondes.
 */
export function parseCsvLine(line: string): readonly string[] {
  const cells: string[] = [];
  let cell = '';
  let quoted = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (quoted) {
      if (char === '"') {
        // Deux guillemets de suite : un guillemet litteral, pas une fermeture.
        if (line[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',' || char === ';' || char === '\t') {
      cells.push(cell.trim());
      cell = '';
    } else {
      cell += char;
    }
  }
  cells.push(cell.trim());
  return cells;
}

function fromCsv(raw: string): readonly Found[] {
  const lines = raw.split(/\r?\n/).filter((line) => line.trim().length > 0);
  const headerLine = lines[0];
  if (headerLine === undefined || lines.length < 2) return [];

  const headers = parseCsvLine(headerLine).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const columnOf = (...names: readonly string[]): number =>
    headers.findIndex((header) => names.includes(header));

  const idColumn = columnOf(...TMDB_KEYS.map((k) => k.replace(/[^a-z0-9]/g, '')));
  const titleColumn = columnOf('title', 'name', 'seriestitle', 'showtitle');
  if (idColumn < 0 && titleColumn < 0) return [];

  const seasonColumn = columnOf('season', 'seasonnumber');
  const episodeColumn = columnOf('episode', 'episodenumber');
  const ratingColumn = columnOf('rating', 'score', 'userrating', 'myrating');
  const episodesWatchedColumn = columnOf('episodeswatched', 'watchedepisodes', 'plays');
  const runtimeColumn = columnOf('runtime', 'runtimeminutes', 'episoderuntime');
  const statusColumn = columnOf('watchstatus', 'userstatus', 'decision', 'list', 'state', 'status');

  const found: Found[] = [];
  for (const line of lines.slice(1)) {
    const cells = parseCsvLine(line);
    const at = (index: number): string | undefined => (index >= 0 ? cells[index] : undefined);

    const tmdbId = toPositiveInt(at(idColumn));
    const title = at(titleColumn);
    if (tmdbId === undefined && (title === undefined || title.length === 0)) continue;

    const seasonNumber = toPositiveInt(at(seasonColumn));
    const episodeNumber = toPositiveInt(at(episodeColumn));
    const stars = toStars(at(ratingColumn));
    const episodesWatched = toPositiveInt(at(episodesWatchedColumn));
    const runtimeMinutes = toPositiveInt(at(runtimeColumn));
    const status = parseWatchStatus(at(statusColumn));

    found.push({
      ...(tmdbId !== undefined ? { tmdbId } : {}),
      ...(title !== undefined && title.length > 0 ? { title } : {}),
      ...(seasonNumber !== undefined ? { seasonNumber } : {}),
      ...(episodeNumber !== undefined ? { episodeNumber } : {}),
      ...(episodesWatched !== undefined ? { episodesWatched } : {}),
      ...(runtimeMinutes !== undefined ? { runtimeMinutes } : {}),
      ...(status !== undefined ? { status } : {}),
      ...(stars !== undefined ? { stars } : {}),
    });
  }
  return found;
}

/**
 * Transforme ce qui a ete releve en journal, et compte ce qui n'a pas pu l'etre.
 *
 * ## 9.0 — pourquoi la provenance est posee ICI, et pas sur le chemin `voltface`
 *
 * Tout ce que cette fonction ecrit est date de `now`, l'instant de l'import : un export
 * tiers ne nous dit pas **quand** la personne a regarde, seulement qu'elle a regarde. La
 * marque dit exactement cela — *cette date est celle de l'entree, pas celle du fait*.
 *
 * 🔴 **Le chemin `voltface` ne doit surtout pas etre marque.** Notre propre export porte
 * les vraies dates de chaque fait ; les declarer « importes » effacerait l'historique
 * qu'on vient precisement de restaurer, et ferait disparaitre de la face et du bilan
 * annuel des annees reellement vecues. Reprendre sa sauvegarde n'est pas reprendre
 * l'historique de quelqu'un d'autre.
 */
function toJournal(
  found: readonly Found[],
  now: Date,
): {
  journal: Journal;
  imported: number;
  skipped: number;
  missed: readonly string[];
  summary: ImportSummary;
} {
  let journal = EMPTY_JOURNAL;
  let imported = 0;
  let skipped = 0;
  const seen = new Set<number>();
  const missed = new Set<string>();
  const titles: string[] = [];
  const perSeries = new Map<
    number,
    {
      episodeKeys: Set<string>;
      maxExplicit: number;
      maxSeason: number;
      maxEpisode: number;
      runtimeMinutes: number | undefined;
      status: 'completed' | 'dropped' | undefined;
    }
  >();

  for (const item of found) {
    if (item.tmdbId === undefined) {
      skipped += 1;
      // Le titre quand l'export le donnait. `Set` : ces fichiers repetent une serie une
      // fois par episode, et lister « Kaamelott » quarante fois n'aide personne.
      if (item.title !== undefined && item.title.length > 0 && missed.size < 50) {
        missed.add(item.title);
      }
      continue;
    }
    const key = journalKey(String(item.tmdbId));

    let stat = perSeries.get(item.tmdbId);
    if (stat === undefined) {
      stat = {
        episodeKeys: new Set<string>(),
        maxExplicit: 0,
        maxSeason: 0,
        maxEpisode: 0,
        runtimeMinutes: undefined,
        status: undefined,
      };
      perSeries.set(item.tmdbId, stat);
    }
    if (item.episodesWatched !== undefined && item.episodesWatched > stat.maxExplicit) {
      stat.maxExplicit = item.episodesWatched;
    }
    if (item.runtimeMinutes !== undefined && stat.runtimeMinutes === undefined) {
      stat.runtimeMinutes = item.runtimeMinutes;
    }
    if (item.status !== undefined) {
      stat.status = item.status;
    }
    if (item.seasonNumber !== undefined) {
      const ep = item.episodeNumber ?? 1;
      stat.episodeKeys.add(`${item.seasonNumber}:${ep}`);
      if (item.seasonNumber > stat.maxSeason) {
        stat.maxSeason = item.seasonNumber;
        stat.maxEpisode = ep;
      } else if (item.seasonNumber === stat.maxSeason && ep > stat.maxEpisode) {
        stat.maxEpisode = ep;
      }
    }

    // Une meme serie revient souvent une fois par episode dans ces exports. On ne la
    // compte qu'une fois, mais on continue d'appliquer ses faits : le dernier episode
    // vu doit gagner, et c'est `setPosition` qui tranche.
    if (!seen.has(item.tmdbId)) {
      seen.add(item.tmdbId);
      imported += 1;
      journal = setWanted(journal, key, true, now);

      if (item.title !== undefined && item.title.length > 0) {
        journal = setSnapshot(journal, key, { title: item.title }, now);
        if (titles.length < 4) titles.push(item.title);
      }
    }

    if (item.seasonNumber !== undefined) {
      const episodeNumber = item.episodeNumber ?? 1;
      const current = journal.entries[key]?.position;
      const isLater =
        current === undefined ||
        item.seasonNumber > current.seasonNumber ||
        (item.seasonNumber === current.seasonNumber && episodeNumber > current.episodeNumber);
      if (isLater) {
        journal = setPosition(journal, key, item.seasonNumber, episodeNumber, now);
      }
      if (item.stars !== undefined) {
        journal = setSeasonRating(journal, key, item.seasonNumber, item.stars, now);
      }
    }
  }

  let episodes = 0;
  let estimatedMinutes = 0;
  let completed = 0;
  let dropped = 0;
  for (const stat of perSeries.values()) {
    const showEpisodes =
      stat.maxExplicit > 0
        ? stat.maxExplicit
        : stat.episodeKeys.size > 1
          ? stat.episodeKeys.size
          : stat.episodeKeys.size === 1
            ? Math.max(1, stat.maxEpisode)
            : 0;
    episodes += showEpisodes;
    estimatedMinutes += showEpisodes * (stat.runtimeMinutes ?? DEFAULT_EPISODE_MINUTES);
    if (stat.status === 'completed') completed += 1;
    else if (stat.status === 'dropped') dropped += 1;
  }

  const summary: ImportSummary = {
    series: imported,
    episodes,
    estimatedMinutes,
    evenings: estimatedMinutes > 0 ? Math.max(1, Math.round(estimatedMinutes / MINUTES_PER_EVENING)) : 0,
    completed,
    dropped,
    titles,
  };

  return { journal: asImported(journal), imported, skipped, missed: [...missed], summary };
}

function summarizeNative(native: Journal, now: Date): ImportSummary {
  const entries = seriesEntries(native);
  const tally = buildTally(native, now);
  let completed = 0;
  let dropped = 0;
  let fallbackEpisodes = 0;
  const titles: string[] = [];

  for (const [, entry] of entries) {
    if (entry.decision?.kind === 'completed' || completionCount(entry) > 0) completed += 1;
    else if (entry.decision?.kind === 'abandoned') dropped += 1;
    if (entry.snapshot?.title !== undefined && titles.length < 4) {
      titles.push(entry.snapshot.title);
    }
    if (entry.position !== undefined) {
      fallbackEpisodes += Math.max(1, entry.position.episodeNumber);
    }
  }

  const episodes = tally.episodes > 0 ? tally.episodes : fallbackEpisodes;
  const estimatedMinutes =
    tally.minutes > 0 ? tally.minutes : episodes * DEFAULT_EPISODE_MINUTES;

  return {
    series: entries.length,
    episodes,
    estimatedMinutes,
    evenings: estimatedMinutes > 0 ? Math.max(1, Math.round(estimatedMinutes / MINUTES_PER_EVENING)) : 0,
    completed,
    dropped,
    titles,
  };
}

/**
 * Lit n'importe quel export et le fusionne dans un journal existant.
 *
 * **Fusionne, jamais ne remplace** : importer sur un appareil deja utilise ne doit rien
 * effacer de ce qu'on y a fait. `mergeJournals` tranche champ par champ, donc les deux
 * apports survivent ( lot 0).
 *
 * @param into journal existant. `EMPTY_JOURNAL` pour un premier import.
 * @param now instant de reference, injecte : ce module n'a pas d'horloge.
 */
export function importForeign(raw: string, into: Journal, now: Date): ImportOutcome {
  // Notre propre format d'abord : c'est le seul dont on garantisse la fidelite, et le
  // deviner par le scan generique perdrait les decisions et les notes d'episode.
  const native = parseJournal(raw, now);
  if (Object.keys(native.entries).length > 0) {
    return {
      journal: mergeJournals(into, native),
      source: 'voltface',
      imported: Object.keys(native.entries).length,
      skipped: 0,
      missed: [],
      summary: summarizeNative(native, now),
    };
  }

  let decoded: unknown;
  try {
    decoded = JSON.parse(raw);
  } catch {
    decoded = undefined;
  }

  if (decoded !== undefined) {
    const found: Found[] = [];
    scan(decoded, 'root', found);
    if (found.length > 0) {
      const built = toJournal(found, now);
      return {
        journal: mergeJournals(into, built.journal),
        source: 'json',
        imported: built.imported,
        skipped: built.skipped,
        missed: built.missed,
        summary: built.summary,
      };
    }
  }

  const rows = fromCsv(raw);
  if (rows.length > 0) {
    const built = toJournal(rows, now);
    return {
      journal: mergeJournals(into, built.journal),
      source: 'csv',
      imported: built.imported,
      skipped: built.skipped,
      missed: built.missed,
      summary: built.summary,
    };
  }

  // Rien compris : on rend le journal **inchange**. Un import rate ne doit jamais
  // laisser l'utilisateur avec moins qu'avant.
  return {
    journal: into,
    source: 'unreadable',
    imported: 0,
    skipped: 0,
    missed: [],
    summary: EMPTY_SUMMARY,
  };
}
