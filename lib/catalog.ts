/**
 * Instanciation du catalogue, et composition catalogue + domaine.
 *
 * C'est ici que le travail utile se fabrique : le fournisseur rend des metadonnees
 * brutes, `src/domain` sait en tirer un statut reel et un decoupage en saisons
 * exploitable. Les pages ne parlent qu'a ce module.
 *
 * — une page serie doit valoir le detour **avec zero critique**.
 * Tout ce que produit ce fichier est derive de donnees publiques : disponible le jour 1,
 * sans un seul utilisateur.
 */

import { TmdbProvider } from '../src/catalog/tmdb';
import type {
  BrowseQuery,
  CatalogProvider,
  DiscoverKind,
  EpisodeGrouping,
  PersonCredit,
  PersonCredits,
  PersonIdentity,
  SeasonDetail,
  SeriesDetail,
  SeriesSummary,
  SeriesArtwork,
  WatchByRegion,
} from '../src/catalog/provider';
import { ExpiringCache, memoizeAsync } from '../src/catalog/cache';
import {
  normalizeSeasons,
  representativeSeason,
  type NormalizedSeasons,
} from '../src/domain/seasons';
import { deriveStatus, type StatusResult } from '../src/domain/status';
import { isShowcased } from '../src/domain/program';
import { seasonCadence } from '../src/domain/cadence';
import {
  PUBLIC_BREAK_POINT_MIN_DROP,
  PUBLIC_MIN_SPREAD_FOR_SHAPE,
  representativeRating,
  starsFromTen,
} from '../src/domain/rating-scale';
import { computeTrajectory, type SeasonScore, type Trajectory } from '../src/domain/trajectory';
import { DEFAULT_LOCALE, localeTag, watchRegion, type Locale } from './i18n';

/** Duree de vie du cache serie : une journee. Les grilles de diffusion bougent peu. */
const SERIES_TTL_MS = 86_400_000;

/** Duree de vie du cache recherche : une heure. Requetes plus variees, moins de valeur. */
const SEARCH_TTL_MS = 3_600_000;

/**
 * Duree de vie des reponses TMDB dans le cache de donnees de l'hote, en secondes.
 *
 * Vingt-quatre heures, comme les pages : une grille de diffusion ne bouge pas plus
 * souvent. C'est ce cache-la qui tient le budget, pas celui en memoire.
 */
const TMDB_FETCH_REVALIDATE_SECONDS = 86_400;

let providerInstance: CatalogProvider | undefined;

/**
 * Un fournisseur par langue.
 *
 * Ils ne different que par l'etiquette envoyee a TMDB, mais ils doivent etre distincts :
 * une seule instance servirait la meme langue de metadonnees a toutes les pages.
 */
const providersByLocale = new Map<Locale, CatalogProvider>();

/**
 * La langue demandee au catalogue pour une page.
 *
 * Extraite pour une seule raison : **elle est testable**, alors qu'une lecture
 * d'environnement enfouie dans une fabrique ne l'est pas. Voir le defaut documente
 * a son appel.
 */
export function catalogLanguage(
  locale: Locale,
  forced: string | undefined = process.env['TMDB_LANGUAGE'],
): string {
  const trimmed = forced?.trim();
  return trimmed !== undefined && trimmed.length > 0 ? trimmed : localeTag(locale);
}

/**
 * Le fournisseur, cree a la demande.
 *
 * Le jeton n'est lu qu'a l'usage et jamais au chargement du module : sans cela, un
 * simple import ferait echouer les tests et le build en l'absence d'environnement.
 */
function getProvider(locale: Locale = DEFAULT_LOCALE): CatalogProvider {
  // Un fournisseur force par un test l'emporte sur tout : c'est le point d'injection.
  if (providerInstance !== undefined) return providerInstance;

  const cached = providersByLocale.get(locale);
  if (cached !== undefined) return cached;

  const accessToken = process.env['TMDB_ACCESS_TOKEN'];
  if (accessToken === undefined || accessToken.trim().length === 0) {
    throw new Error(
      'TMDB_ACCESS_TOKEN manquant. Copier .env.example en .env et renseigner le jeton v4.',
    );
  }

  // ⚠️ La langue du catalogue suit desormais celle de la PAGE, et non une variable
  // d'environnement globale.
  //
  // Le commentaire qui etait ici disait deja la regle — « servir une page anglaise avec
  // des synopsis francais serait pire que ne pas traduire du tout » — et le code faisait
  // exactement l'inverse : `TMDB_LANGUAGE` valait une seule langue pour tout le site,
  // donc `/serie/1396` et `/fr/serie/1396` recevaient le meme synopsis. Avec un
  // `TMDB_LANGUAGE=fr-FR` oublie dans l'environnement, ce sont les pages ANGLAISES —
  // celles que les moteurs indexent, le canal d'acquisition n°1 — qui servaient du
  // francais. L'intention etait ecrite, l'effet etait nul : la forme d'echec propre a ce
  // projet, rencontree ici pour la quatrieme fois.
  //
  // `TMDB_LANGUAGE` reste lu, mais **uniquement** comme forcage de diagnostic : il
  // ecrase toutes les langues, ce qui n'a de sens que pour reproduire un bogue.
  //
  // 🔴 **Et le forcage se declenchait sur une variable VIDE.** `??` ne retombe que sur
  // `null` ou `undefined` : `TMDB_LANGUAGE=` — la ligne telle qu'elle figure dans
  // `.env.example`, donc dans le `.env` de quiconque part de l'exemple — rendait la chaine
  // vide, qui **est** une valeur. Le catalogue etait alors interroge sans langue, c'est-a-dire
  // en anglais, et `/fr/serie/1396` servait un synopsis anglais.
  //
  // Le defaut ne se voyait qu'en local : la variable n'existe pas chez Vercel, donc la
  // production etait juste. Constate au navigateur, jamais par un test — d'ou celui qui
  // accompagne cette ligne.
  const language = catalogLanguage(locale);
  const provider = new TmdbProvider({
    accessToken,
    language,
    // Le cache de donnees de Next, partage entre toutes les instances et persistant —
    // contrairement au cache memoire, propre a chaque instance sans etat.
    //
    // C'est LUI qui tient le budget. Verifie en production le 2026-08-02 : les pages
    // serie repondaient `X-Vercel-Cache: MISS` malgre leur `revalidate`, donc chaque
    // visite rejouait tous les appels TMDB.
    requestInit: { next: { revalidate: TMDB_FETCH_REVALIDATE_SECONDS } } as RequestInit,
  });
  providersByLocale.set(locale, provider);
  return provider;
}

/**
 * Remplace le fournisseur — reserve aux tests.
 *
 * ⚠️ **Vider TOUS les caches, sans exception.** Un cache oublie ici survit au changement de
 * fournisseur : le double injecte par un test recoit alors la reponse du **fournisseur
 * precedent**, ce qui fait passer un test qui devrait echouer — ou echouer un test selon
 * l'ordre d'execution des fichiers, le pire des deux.
 *
 * `creatorCache` et `watchCache` manquaient depuis leur creation ; le defaut est reste
 * invisible parce qu'aucun test n'injectait deux fournisseurs de suite en s'appuyant sur eux.
 * Corrige le 2026-08-03 en ajoutant `groupingCache`, qui aurait ete le troisieme oubli.
 */
export function setProvider(provider: CatalogProvider | undefined): void {
  providerInstance = provider;
  providersByLocale.clear();
  // Le registre, jamais une liste recopiee : voir {@link CACHES}. Quatre oublis en
  // trois semaines ont montre qu'une enumeration a la main ne se maintient pas.
  for (const cache of CACHES) cache.clear();
}

/**
 * 🔴 **Tous les caches, et le seul moyen de ne plus en oublier un.**
 *
 * `setProvider` les vidait **un par un**, a la main. Le commentaire qui l'accompagne
 * raconte deja deux oublis (`creatorCache`, `watchCache`), un troisieme evite de justesse
 * (`groupingCache`), et previent : *« un cache oublie ici survit au changement de
 * fournisseur, ce qui fait passer un test qui devrait echouer — ou echouer selon l'ordre
 * d'execution, le pire des deux. »*
 *
 * Mesure du 2026-08-11 : **huit caches declares, sept vides**. `artworkCache`, ajoute avec
 * le choix d'affiche le 2026-08-10, etait le **quatrieme** oubli — celui-la meme que le
 * commentaire annoncait.
 *
 * Un avertissement ne tient pas une invariante. `enrole` la tient : un cache non inscrit
 * n'existe pas, parce que c'est la seule facon d'en obtenir un ici.
 */
const CACHES: ExpiringCache<never>[] = [];

function enrole<T>(cache: ExpiringCache<T>): ExpiringCache<T> {
  CACHES.push(cache as unknown as ExpiringCache<never>);
  return cache;
}

const seriesCache = enrole(new ExpiringCache<SeriesDetail>({ maxEntries: 2_000 }));
const searchCache = enrole(new ExpiringCache<readonly SeriesSummary[]>({ maxEntries: 500 }));
const seasonCache = enrole(new ExpiringCache<SeasonDetail>({ maxEntries: 2_000 }));
const discoverCache = enrole(new ExpiringCache<readonly SeriesSummary[]>({ maxEntries: 100 }));

const throughSeries = memoizeAsync(seriesCache, SERIES_TTL_MS);
const throughSearch = memoizeAsync(searchCache, SEARCH_TTL_MS);
const throughSeason = memoizeAsync(seasonCache, SERIES_TTL_MS);
const throughDiscover = memoizeAsync(discoverCache, SERIES_TTL_MS);

const creatorCache = enrole(new ExpiringCache<readonly SeriesSummary[]>({ maxEntries: 1_000 }));
const throughCreator = memoizeAsync(creatorCache, SERIES_TTL_MS);

// ⚠️ Un cache distinct de `creatorCache` et **pas un partage** : les deux lisent le meme
// endpoint mais n'en gardent pas la meme chose, et la meme cle rendrait a l'un la forme de
// l'autre. `enrole` l'inscrit, donc changer de fournisseur le vide aussi — c'est l'invariant
// que `catalog-caches.test.ts` tient depuis qu'un cache oublie a rendu l'affiche du
// fournisseur precedent.
const personCreditsCache = enrole(new ExpiringCache<PersonCredits>({ maxEntries: 1_000 }));
const throughPersonCredits = memoizeAsync(personCreditsCache, SERIES_TTL_MS);

const watchCache = enrole(new ExpiringCache<WatchByRegion>({ maxEntries: 2_000 }));
const throughWatch = memoizeAsync(watchCache, SERIES_TTL_MS);

const artworkCache = enrole(new ExpiringCache<SeriesArtwork>({ maxEntries: 2_000 }));
const throughArtwork = memoizeAsync(artworkCache, SERIES_TTL_MS);

const groupingCache = enrole(new ExpiringCache<readonly EpisodeGrouping[]>({ maxEntries: 2_000 }));
const throughGroupings = memoizeAsync(groupingCache, SERIES_TTL_MS);

/**
 * Les decoupages concurrents d'une serie, prets a comparer.
 *
 * ## Ce que ca coute, et pourquoi c'est acceptable
 *
 * **Un appel de plus par serie et par cycle de cache.** La page serie en fait deja
 * plusieurs, la route est `force-static` avec un `revalidate` de 24 h, et la reponse est
 * minuscule (quelques lignes par decoupage). Le budget tient.
 *
 * **Pas de langue dans la cle** : les noms de decoupages sont saisis par les contributeurs
 * TMDB (« Netflix Seasons », « German DVD Release ») et ne sont pas traduits. Y mettre la
 * locale doublerait le cache pour un contenu identique — meme raisonnement que
 * {@link watchOptions}.
 *
 * Degrade en liste vide : n'avoir aucun decoupage alternatif est le **cas courant**, pas une
 * erreur, et une serie dont on ne sait pas repondre doit s'afficher comme les autres.
 */
export async function episodeGroupings(id: string): Promise<readonly EpisodeGrouping[]> {
  try {
    return await throughGroupings(id, () => getProvider().episodeGroups(id));
  } catch {
    return [];
  }
}

/**
 * Duree mediane d'un episode d'une saison, en minutes.
 *
 * **Mediane et non moyenne** : un pilote rallonge ou un final de deux heures
 * suffisent a fausser une moyenne, et c'est exactement le piege dans lequel la
 * premiere version est tombee — Stranger Things affichait 90 heures au lieu de 45,
 * parce que la duree venait du seul dernier episode paru.
 */
export function medianRuntime(season: SeasonDetail): number | undefined {
  const runtimes = season.episodes
    .map((e) => e.runtimeMinutes)
    .filter((r): r is number => r !== undefined && r > 0)
    .sort((a, b) => a - b);

  if (runtimes.length === 0) return undefined;
  const middle = Math.floor(runtimes.length / 2);
  if (runtimes.length % 2 === 1) return runtimes[middle];
  const lower = runtimes[middle - 1];
  const upper = runtimes[middle];
  if (lower === undefined || upper === undefined) return undefined;
  return (lower + upper) / 2;
}

/**
 * Ce qu'une page serie a besoin de savoir.
 *
 * Aucun champ n'est destine a etre stocke : le catalogue est loue, pas possede.
 */
export interface SeriesPageData {
  readonly detail: SeriesDetail;
  readonly seasons: NormalizedSeasons;
  readonly status: StatusResult;
  /** Nombre d'episodes des saisons regulieres diffusees. */
  readonly episodeCount: number;
  /**
   * Engagement total demande, en minutes, si la duree d'episode est connue.
   *
   * C'est la reponse chiffree a « ca vaut mes 40 heures ? » — la question qu'on pose a
   * une serie et jamais a un film.
   *
   * Toujours une **estimation** : duree mediane d'un episode d'une saison
   * representative, multipliee par le nombre total d'episodes.
   */
  readonly totalRuntimeMinutes?: number;
}

/**
 * ⚠️ **La langue fait partie de la cle de cache.**
 *
 * Sans elle, la premiere requete d'une serie fixerait la langue de son synopsis pour
 * toutes les autres : `/serie/1396` et `/fr/serie/1396` se serviraient mutuellement leur
 * contenu selon qui arrive en premier. C'est le genre de defaut qui ne se reproduit pas
 * a la demande et qu'on ne trouve jamais en relisant le code.
 */
function keyIn(locale: Locale, key: string): string {
  return `${locale}:${key}`;
}

export async function searchSeries(
  query: string,
  locale: Locale = DEFAULT_LOCALE,
  page = 1,
): Promise<readonly SeriesSummary[]> {
  const trimmed = query.trim();
  if (trimmed.length === 0) return [];
  // ⚠️ **La page entre dans la cle de cache**, et l'oublier serait la panne la plus
  // difficile a voir : la page 2 servirait les resultats de la page 1, donc la pagination
  // aurait l'air de marcher en rendant deux fois la meme chose. Meme forme que `discover`.
  return throughSearch(keyIn(locale, `${trimmed.toLowerCase()}#${page}`), () =>
    getProvider(locale).search(trimmed, page),
  );
}

export async function getSeriesDetail(
  id: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<SeriesDetail> {
  return throughSeries(keyIn(locale, id), () => getProvider(locale).getSeries(id));
}

/**
 * Listes de decouverte.
 *
 * Sans elles, **aucune page serie n'est atteignable** depuis une page indexable
 * (audit du 2026-08-01). Ce sont donc les liens qui rendent le canal d'acquisition
 * n°1 possible, pas un ornement de la page d'accueil.
 *
 * Degrade en liste vide plutot que de lever : l'accueil est la porte d'entree, il
 * doit s'afficher meme quand le catalogue est en panne.
 */
/**
 * Combien de gens doivent avoir note un programme pour qu'il entre en vitrine.
 *
 * 🔴 **`popular` chez TMDB ne veut pas dire connu.** Mesure contre l'API le 2026-08-13, sur
 * `tv/popular?language=fr-FR`, les trois pages que sert ce produit :
 *
 *     page 1   10 entrees sur 20 sous 50 votes   « Hockey Psychology » = 0
 *     page 3    9 entrees sur 20 sous 50 votes   « Capitao Furacao » = 0, « Rote Rosen » = 5
 *     page 4    7 entrees sur 20 sous 50 votes   « CITV Breakfast » = 0
 *
 * Autrement dit **la moitie de la vitrine** etait des feuilletons quotidiens regionaux, de la
 * telerealite et des journaux televises — le classement de TMDB mesure le trafic sur leur
 * site, pas la notoriete. Le defaut se voyait le mieux la ou la promesse est ecrite noir sur
 * blanc, sur la 404 : *« celles que tout le monde a vues »*, sous laquelle s'affichait
 * *« Caresser les tetons de mon ours hibernant »* (7 votes).
 *
 * ⚠️ **50 et pas 200.** C'est un plancher contre le bruit, pas un jury de qualite : il coupe
 * la grappe a 0-38 votes que la mesure isole nettement, et laisse passer ce qui est connu
 * ailleurs qu'ici (« Kamen Rider », 104). Monte plus haut, il viderait les rangees — il en
 * reste 10 a 13 par page, et les ecrans en demandent 12.
 *
 * ⚠️ **Le catalogue n'est pas touche.** Chercher « Rote Rosen » la trouve, sa fiche existe et
 * s'ouvre : c'est la meme frontiere que `isShowcased`, et c'est la seule qui soit tenable —
 * une vitrine choisit, un catalogue n'exclut pas.
 */
const MIN_SHOWCASE_VOTES = 50;

/**
 * ⚠️ L'absence de compte **laisse passer**. Une source qui ne porterait pas le champ viderait
 * sinon toutes les rangees d'un coup, et ce serait un ecran noir pour une donnee manquante —
 * exactement le patron de panne silencieuse que `kind === undefined` evite juste a cote.
 */
const isPopular = (s: SeriesSummary): boolean =>
  s.voteCount === undefined || s.voteCount >= MIN_SHOWCASE_VOTES;

export async function discover(
  kind: DiscoverKind,
  page = 1,
  locale: Locale = DEFAULT_LOCALE,
): Promise<readonly SeriesSummary[]> {
  try {
    const all = await throughDiscover(keyIn(locale, `${kind}:${page}`), () =>
      getProvider(locale).discover(kind, page),
    );
    // Filtre la **vitrine**, pas le catalogue : une page serie reste accessible pour
    // n'importe quel programme si quelqu'un la cherche. Sans ce filtre, la rangee
    // « En attente » remontait le journal televise allemand et de la telerealite
    // (constate en production le 2026-08-01).
    return all.filter((s) => (s.kind === undefined || isShowcased(s.kind)) && isPopular(s));
  } catch {
    return [];
  }
}

/**
 * Parcourt le catalogue selon des criteres.
 *
 * ## Ce que ca ajoute a `discover`, et pourquoi ce n'est pas la meme fonction
 *
 * `discover` sert **la vitrine** : trois listes editorialisees, choisies par nous, dont le
 * contenu ne depend de personne. Celle-ci sert **une question posee** — « les policiers
 * britanniques des annees 2000 » —, et sa reponse depend entierement de qui demande. Les
 * fondre obligerait `DiscoverKind` a porter une combinatoire, alors qu'il porte une
 * editorialisation.
 *
 * ⚠️ Le meme cache et le meme filtre de vitrine s'appliquent : une facette n'est pas une
 * derogation. La cle de cache porte les trois criteres **et la langue** — sans quoi
 * `/parcourir?genre=crime` en francais servirait le resultat anglais, exactement le defaut
 * que `keyIn` existe pour empecher (`tests/catalog-locale.test.ts`).
 *
 * Degrade en liste vide plutot que de lever, comme `discover` : une facette en panne doit
 * rendre un ecran qui dit « rien ici », pas une page d'erreur.
 */
/** Ce qu'une page de `discover` rend chez TMDB quand il en reste. */
const TMDB_PAGE_SIZE = 20;

/**
 * ⚠️ **`hasMore` se lit AVANT le filtre de vitrine, jamais apres.**
 *
 * La page rendait 18 series pour 20 servies : le filtre en retire toujours quelques-unes.
 * Deduire « il n'y a plus rien » d'un resultat filtre court ferait donc disparaitre la suite
 * des qu'une page contient six programmes sans notes — c'est-a-dire souvent, et d'autant plus
 * souvent qu'on avance dans le catalogue.
 *
 * Une page pleine chez le fournisseur veut dire qu'il en reste. C'est le seul signal fiable
 * dont on dispose sans payer un appel de plus pour aller voir.
 */
export async function browse(
  query: BrowseQuery,
  page = 1,
  locale: Locale = DEFAULT_LOCALE,
): Promise<{ readonly items: readonly SeriesSummary[]; readonly hasMore: boolean }> {
  const key = `browse:${query.genre ?? ''}:${query.decade ?? ''}:${query.sort ?? ''}:${query.run ?? ''}:${query.length ?? ''}:${page}`;
  try {
    const all = await throughDiscover(keyIn(locale, key), () =>
      getProvider(locale).browse(query, page),
    );
    return {
      items: all.filter((s) => (s.kind === undefined || isShowcased(s.kind)) && isPopular(s)),
      hasMore: all.length >= TMDB_PAGE_SIZE,
    };
  } catch {
    return { items: [], hasMore: false };
  }
}

/**
 * Compose tout ce qu'affiche une page serie.
 *
 * @param now instant de reference, injecte pour que le statut soit testable. Le domaine
 *   n'a pas d'horloge implicite : c'est ce qui rend `deriveStatus` verifiable.
 */
export async function getSeriesPageData(
  id: string,
  now: Date = new Date(),
  locale: Locale = DEFAULT_LOCALE,
): Promise<SeriesPageData> {
  const detail = await getSeriesDetail(id, locale);

  const productionEnded = detail.production === 'ended' || detail.production === 'canceled';
  const seasons = normalizeSeasons(id, detail.seasons, { now, productionEnded });

  // Le rythme se lit sur les saisons deja diffusees : c'est ce qui rend le seuil de
  // « sans nouvelle » propre a chaque serie plutot qu'arbitraire (`cadence.ts`).
  const cadence = seasonCadence(seasons.rateable);

  const status = deriveStatus(
    {
      production: detail.production,
      ...(detail.lastAiredAt !== undefined ? { lastAiredAt: detail.lastAiredAt } : {}),
      ...(detail.nextAiringAt !== undefined ? { nextAiringAt: detail.nextAiringAt } : {}),
      ...(cadence !== undefined ? { cadence } : {}),
    },
    now,
  );

  const episodeCount = seasons.rateable.reduce((sum, s) => sum + s.episodeCount, 0);
  const runtime = await estimateEpisodeRuntime(id, detail, seasons, locale);

  return {
    detail,
    seasons,
    status,
    episodeCount,
    ...(runtime !== undefined && episodeCount > 0
      ? { totalRuntimeMinutes: episodeCount * runtime }
      : {}),
  };
}

/**
 * Estime la duree d'un episode, en minutes.
 *
 * Un appel supplementaire par serie, mis en cache 24 h comme la page elle-meme : le
 * cout est negligeable et c'est le seul moyen d'obtenir un
 * chiffre juste. TMDB ne renseigne plus `episode_run_time`, et se contenter du
 * dernier episode paru donne un resultat faux du simple au double sur les series
 * dont le final est un long-metrage.
 *
 * Degradation en cascade : mediane d'une saison representative, puis ce que la
 * fiche serie veut bien donner, puis rien. Ne jamais afficher un chiffre faux vaut
 * mieux que remplir la case.
 */
async function estimateEpisodeRuntime(
  id: string,
  detail: SeriesDetail,
  seasons: NormalizedSeasons,
  locale: Locale = DEFAULT_LOCALE,
): Promise<number | undefined> {
  const sample = representativeSeason(seasons);
  if (sample !== undefined) {
    try {
      const seasonNumber = sample.ref.seasonNumber;
      const full = await throughSeason(keyIn(locale, `${id}:${seasonNumber}`), () =>
        getProvider(locale).getSeason(id, seasonNumber),
      );
      const median = medianRuntime(full);
      if (median !== undefined) return median;
    } catch {
      // Le catalogue peut tomber : on continue avec ce qu'on a deja.
    }
  }
  return detail.episodeRunTimeMinutes;
}

/** Un resultat de liste, enrichi de son statut reel quand il a pu etre calcule. */
export interface SeriesWithStatus {
  readonly summary: SeriesSummary;
  readonly status?: StatusResult;
}

/**
 * Hydrate une liste avec le statut reel de chaque serie.
 *
 * **Un appel par serie** — a ne faire que sur une page mise en cache. L'accueil est
 * en ISR quotidien : douze series hydratees coutent douze appels par jour, quel que
 * soit le trafic. La recherche, elle, est dynamique : l'y appliquer couterait un
 * appel par resultat et par requete, ce que le budget interdit.
 *
 * Chaque serie degrade independamment : une fiche indisponible perd son statut, pas
 * sa vignette.
 */
export async function withStatus(
  summaries: readonly SeriesSummary[],
  now: Date = new Date(),
  locale: Locale = DEFAULT_LOCALE,
): Promise<readonly SeriesWithStatus[]> {
  return Promise.all(
    summaries.map(async (summary) => {
      try {
        const detail = await getSeriesDetail(summary.providerId, locale);
        const seasons = normalizeSeasons(summary.providerId, detail.seasons, { now });
        const cadence = seasonCadence(seasons.rateable);
        return {
          summary,
          status: deriveStatus(
            {
              production: detail.production,
              ...(detail.lastAiredAt !== undefined ? { lastAiredAt: detail.lastAiredAt } : {}),
              ...(detail.nextAiringAt !== undefined ? { nextAiringAt: detail.nextAiringAt } : {}),
              ...(cadence !== undefined ? { cadence } : {}),
            },
            now,
          ),
        };
      } catch {
        return { summary };
      }
    }),
  );
}

/**
 * Nombre maximal de saisons interrogees pour tracer une courbe.
 *
 * Chaque saison coute un appel. Au-dela d'une quinzaine, la courbe n'apprend plus
 * grand-chose et la facture grimpe pour rien — le cas *Les Simpson* ne doit pas couter
 * trente-six appels.
 */
const MAX_SEASONS_FOR_TRAJECTORY = 15;

/**
 * Trajectoire etablie a partir des notes **du public TMDB**.
 *
 * Ce ne sont pas les notes de ce produit, et ce module ne pretend pas le contraire :
 * l'origine remonte jusqu'a l'affichage. Elles servent a amorcer — une page serie doit
 * valoir le detour avec zero critique — et elles activent enfin
 * `computeTrajectory`, ecrit et teste des le premier jour sans jamais servir.
 *
 * Les saisons trop peu votees sont absentes de la courbe plutot qu'inventees.
 */
export async function publicTrajectory(
  id: string,
  seasons: NormalizedSeasons,
  locale: Locale = DEFAULT_LOCALE,
): Promise<Trajectory | undefined> {
  const candidates = seasons.rateable.slice(0, MAX_SEASONS_FOR_TRAJECTORY);
  if (candidates.length < 2) return undefined;

  const scores = await Promise.all(
    candidates.map(async (season) => {
      const seasonNumber = season.ref.seasonNumber;
      try {
        const full = await throughSeason(keyIn(locale, `${id}:${seasonNumber}`), () =>
          getProvider(locale).getSeason(id, seasonNumber),
        );
        const median = representativeRating(
          full.episodes
            .filter((e) => e.voteAverage !== undefined && e.voteCount !== undefined)
            .map((e) => ({ voteAverage: e.voteAverage!, voteCount: e.voteCount! })),
        );
        const stars = starsFromTen(median);
        return stars !== undefined ? { seasonNumber, stars } : undefined;
      } catch {
        return undefined;
      }
    }),
  );

  const usable = scores.filter((s): s is SeasonScore => s !== undefined);
  if (usable.length < 2) return undefined;

  // Seuil de decrochage adapte a des notes de foule, qui ne bougent presque pas
  // (`rating-scale.ts`). Avec le seuil des notes humaines, le decrochage de *Dexter*
  // etait invisible.
  return computeTrajectory(id, usable, {
    minDrop: PUBLIC_BREAK_POINT_MIN_DROP,
    minSpread: PUBLIC_MIN_SPREAD_FOR_SHAPE,
  });
}


/**
 * Pays pour lequel la disponibilite est demandee.
 *
 * La disponibilite est **toujours** nationale : afficher celle d'un autre pays serait
 * pire que ne rien afficher.
 *
 * ⚠️ **C'est le repli le plus fragile du produit, et il faut le dire.** Deduire le pays
 * de la langue est faux par construction : un anglophone n'est pas americain, un
 * francophone n'est ni belge ni canadien par defaut. Tant qu'il n'y a ni compte ni
 * preference, ce repli sert a ne pas afficher une page vide — il ne sert pas a etre
 * juste. La preference explicite (`MyPlatforms`, puis le compte) est ce qui le remplace.
 */
const DEFAULT_WATCH_REGION = watchRegion(DEFAULT_LOCALE);

/**
 * Les pays que la page serie sert **toujours**, quels que soient les choix du lecteur.
 *
 * ## 🔴 Pourquoi une liste fixe, et pas les pays de la personne
 *
 * La page serie est rendue **cote serveur et mise en cache au bord, partagee entre tous
 * les visiteurs**. Les pays choisis, eux, vivent dans le journal — c'est-a-dire dans le
 * navigateur. Servir « les pays de la personne » demanderait donc de rendre la page par
 * visiteur : une invocation par visite, exactement le cout que ce depot refuse partout et
 * pour lequel il a deja renonce au middleware.
 *
 * On sert donc un ensemble fixe et **le navigateur filtre**. Le cache reste partage, la
 * page reste statique, et le lecteur voit ses pays a lui.
 *
 * ⚠️ Le cout est reel mais borne : l'appel TMDB rend le monde entier de toute facon, et
 * cette liste ne fait que decider **combien on en garde dans le HTML**. La rallonger
 * alourdit chaque page serie ; c'est le seul arbitrage a tenir ici.
 */
export const SERVED_WATCH_REGIONS = [
  'FR', 'BE', 'CH', 'CA', 'GB', 'US', 'DE', 'ES', 'IT', 'NL', 'PT', 'AU',
] as const;

/**
 * Ou regarder une serie.
 *
 * Complete la decision que le reste de la page prepare : « 62 h, decroche en saison 5,
 * et c'est sur Netflix » repond a la question entiere. Sans ce dernier element, le
 * visiteur doit aller ailleurs pour agir.
 *
 * Degrade en liste vide : une serie indisponible dans le pays est le cas courant, pas
 * une erreur.
 */
export async function watchOptions(
  id: string,
  regions: readonly string[] = [DEFAULT_WATCH_REGION],
): Promise<WatchByRegion> {
  // ⚠️ Les pays sont **normalises et tries** avant d'entrer dans la cle de cache : sans
  // cela `['FR','GB']` et `['gb','fr']` seraient deux entrees pour la meme reponse, et le
  // cache se remplirait de doublons au lieu de servir.
  const wanted = [...new Set(regions.map((one) => one.toUpperCase()))].sort();
  if (wanted.length === 0) return {};
  try {
    // Pas de langue dans la cle : ce que renvoie cet appel est une liste de marques,
    // que TMDB ne traduit pas. Y ajouter la locale doublerait le cache pour rien.
    return await throughWatch(`${id}:${wanted.join(',')}`, () =>
      getProvider().watchOptions(id, wanted),
    );
  } catch {
    return {};
  }
}

/**
 * Les visuels proposes pour une serie.
 *
 * Degrade en listes vides : beaucoup de series n'ont qu'une affiche, et le selecteur se
 * tait alors tout seul — il n'y a rien a choisir.
 */
export async function artwork(id: string): Promise<SeriesArtwork> {
  try {
    return await throughArtwork(id, () => getProvider().artwork(id));
  } catch {
    return { posters: [], backdrops: [] };
  }
}

/** Une note d'episode destinee a la grille. */
export interface EpisodeRating {
  readonly seasonNumber: number;
  readonly episodeNumber: number;
  readonly title?: string;
  readonly voteAverage: number;
  readonly voteCount: number;
  /**
   * Quand l'episode est sorti.
   *
   * 🔴 **Lue chez TMDB depuis toujours, et jetee.** `tmdb.ts` la parse (`air_date`),
   * `EpisodeDetail.airedAt` la porte, et l'audit du 2026-08-17 n'a trouve **aucun lecteur**
   * dans tout le depot. Cinquieme fois que ce depot rencontre ce motif, apres la note du
   * public, le creux de la trajectoire, `publishedAt` et `updated_at` — et
   * `ProductionDetails.tsx` l'a deja ecrit : *le defaut recurrent de ce depot n'est pas de
   * mal chercher la donnee, c'est de ne pas afficher celle qu'il a*.
   *
   * ⚠️ Facultative : beaucoup d'episodes anciens n'en ont pas chez TMDB, et une grille sans
   * date vaut infiniment mieux qu'une grille absente.
   */
  readonly airedAt?: Date;
}

/** Une saison et ses episodes notes. */
export interface SeasonRatings {
  readonly seasonNumber: number;
  readonly episodes: readonly EpisodeRating[];
}

/**
 * Plafond d'episodes charges pour la grille.
 *
 * *Detective Conan* compte plus de mille episodes : une grille de cette taille est
 * illisible **et** hors budget. On s'arrete aux saisons qui tiennent a l'ecran.
 */
const MAX_SEASONS_FOR_GRID = 15;

/**
 * Notes episode par episode, pour la grille.
 *
 * Reutilise exactement le meme cache que la trajectoire — `throughSeason` —, donc
 * afficher les deux sur une page ne coute pas un appel de plus.
 */
export async function episodeRatings(
  id: string,
  seasons: NormalizedSeasons,
  locale: Locale = DEFAULT_LOCALE,
): Promise<readonly SeasonRatings[]> {
  const candidates = seasons.rateable.slice(0, MAX_SEASONS_FOR_GRID);

  const rows = await Promise.all(
    candidates.map(async (season) => {
      const seasonNumber = season.ref.seasonNumber;
      try {
        const full = await throughSeason(keyIn(locale, `${id}:${seasonNumber}`), () =>
          getProvider(locale).getSeason(id, seasonNumber),
        );
        const episodes = full.episodes
          .filter(
            (e): e is typeof e & { voteAverage: number; voteCount: number } =>
              e.voteAverage !== undefined &&
              e.voteAverage > 0 &&
              e.voteCount !== undefined,
          )
          .map((e) => ({
            seasonNumber,
            episodeNumber: e.episodeNumber,
            voteAverage: e.voteAverage,
            voteCount: e.voteCount,
            ...(e.title !== undefined ? { title: e.title } : {}),
            ...(e.airedAt !== undefined ? { airedAt: e.airedAt } : {}),
          }))
          .sort((a, b) => a.episodeNumber - b.episodeNumber);
        return { seasonNumber, episodes };
      } catch {
        return { seasonNumber, episodes: [] };
      }
    }),
  );

  return rows.filter((r) => r.episodes.length > 0);
}

/**
 * Series populaires **en attente d'une suite**, les plus longues attentes d'abord.
 *
 * C'est la seule liste qui montre reellement ce que fait le produit. Les listes
 * « tendances » et « en cours de diffusion » ne contiennent, par construction, que
 * des series actives : verifie en ligne le 2026-08-01, les vingt-quatre vignettes
 * affichaient « en cours » ou « ep. dans N j », et pas une seule « en attente ·
 * N mois ». Le differenciateur etait invisible la ou les gens arrivent.
 *
 * Trier par attente decroissante n'est pas cosmetique : une serie muette depuis deux
 * ans est plus parlante qu'une autre en pause depuis trois mois.
 */
export async function waitingSeries(
  limit = 12,
  now: Date = new Date(),
  locale: Locale = DEFAULT_LOCALE,
): Promise<readonly SeriesWithStatus[]> {
  // Trois pages, pas deux : le filtrage de la vitrine retire une part des resultats,
  // et le tri par attente n'a d'interet que s'il a de quoi choisir.
  const pages = await Promise.all([
    discover('popular', 1, locale),
    discover('popular', 2, locale),
    discover('popular', 3, locale),
  ]);
  const hydrated = await withStatus(pages.flat(), now, locale);

  return hydrated
    .filter(
      (s) =>
        s.status?.status === 'between_seasons' || s.status?.status === 'awaiting_renewal',
    )
    .sort((a, b) => (b.status?.daysSinceLastAired ?? 0) - (a.status?.daysSinceLastAired ?? 0))
    .slice(0, limit);
}

/**
 * Les autres series des createurs d'une serie.
 *
 * **Premier** maillage interne du site, et il est **factuel** : « du meme createur » est un
 * credit de production, pas un calcul de similarite — ce qui le distingue de la
 * recommandation algorithmique, bannie par `ROADMAP.md` §3 (commit `926ee6f`).
 *
 * ⚠️ Il n'est plus le seul depuis le 2026-08-16 : `SeriesDetail.recommendations` en pose un
 * second, et la position que ca engage est ecrite au montage de `Recommended` dans
 * `app/(site)/serie/[id]/page.tsx`. Trois commentaires du depot disaient « le seul » ; les
 * laisser aurait fait croire a une regle encore appliquee.
 *
 * Repond aussi au dernier trou du canal d'acquisition : une page serie ne renvoyait
 * vers aucune autre, ce qui en faisait un cul-de-sac pour le visiteur comme pour le
 * crawl.
 *
 * Un appel par createur, mis en cache 24 h — et la plupart des series n'en declarent
 * qu'un, quand elles en declarent. Degrade en liste vide sans bruit : beaucoup de
 * series, surtout hors des Etats-Unis, n'ont aucun credit de creation.
 */
/**
 * Une personne : son nom, et les series ou on la trouve.
 *
 * 🔴 **Le generique etait un cul-de-sac.** Douze visages par fiche, aucun cliquable. Le
 * commentaire de `Cast.tsx` disait pourquoi — *« cette route n'existe pas […] douze liens
 * morts sur la fiche la plus visitee auraient ete pires que l'absence de generique »* — et
 * finissait par *« le jour ou une page personne existera, c'est ici que le lien reviendra »*.
 *
 * ⚠️ **Le meme cache que `alsoByCreators`**, et c'est le point : `seriesByCreator` interroge
 * `/person/{id}/tv_credits`, deja appele pour « du meme createur ». Une page personne ouverte
 * depuis une fiche dont le createur est cette personne ne coute donc **aucun appel de plus**.
 * Le nom, lui, en coute un — et c'est le seul.
 *
 * Degrade en `undefined` plutot que de lever : une identite inconnue est une 404 legitime,
 * une panne de catalogue ne doit pas en devenir une.
 */
export async function person(
  personId: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<
  | (PersonIdentity & {
      /** Ce qu'elle a joue, du plus recent au plus ancien. */
      readonly cast: readonly PersonCredit[];
      /** Ce qu'elle a fabrique — ecrit, realise, produit. Meme ordre. */
      readonly crew: readonly PersonCredit[];
      /** Les deux ensemble, dedoublonnees : ce que le compte de l'en-tete annonce. */
      readonly series: readonly SeriesSummary[];
    })
  | undefined
> {
  if (!/^[0-9]+$/.test(personId)) return undefined;
  try {
    const [identity, credits] = await Promise.all([
      getProvider(locale).personName(personId),
      throughPersonCredits(keyIn(locale, personId), () =>
        getProvider(locale).personCredits(personId),
      ),
    ]);
    if (identity === undefined) return undefined;

    /**
     * Ce qu'une page de personne montre, et dans quel ordre.
     *
     * ⚠️ **Le tri est ici et pas dans le fournisseur** : TMDB rend ses credits dans un ordre
     * qui lui appartient (ni chronologique, ni par importance), et une filmographie qu'on
     * parcourt se lit du plus recent au plus ancien — c'est ce que fait la reference, et
     * c'est ce que « pas de tri » designait dans le releve du 2026-08-16.
     *
     * ⚠️ Une serie sans date passe **derriere** et non devant : `undefined` trie a zero
     * naivement, ce qui remonterait les inconnues en tete d'une page dont le premier ecran
     * decide si l'on reste.
     */
    const rank = (one: PersonCredit): number => one.series.firstAirDate?.getTime() ?? -Infinity;
    const shown = (list: readonly PersonCredit[]): readonly PersonCredit[] =>
      list
        // Meme regle de vitrine qu'ailleurs : on ne met pas en avant un journal televise.
        .filter((one) => one.series.kind === undefined || isShowcased(one.series.kind))
        // 🔴 Sans affiche, la vignette est un rectangle noir — le meme constat que sous « du
        // meme createur » le 2026-08-12 : les credits remontent des pilotes jamais diffuses
        // dont TMDB n'a aucune image.
        .filter((one) => one.series.posterPath !== undefined)
        .toSorted((a, b) => rank(b) - rank(a));

    const cast = shown(credits.cast);
    const crew = shown(credits.crew);

    return {
      ...identity,
      cast,
      crew,
      /**
       * La liste plate, dedoublonnee — ce que la page rendait avant, et ce dont le compte de
       * l'en-tete a besoin. `cast` d'abord : quand quelqu'un a joue **et** produit, c'est
       * sous son visage qu'on le cherche.
       */
      series: dedupeById([...cast, ...crew].map((one) => one.series)),
    };
  } catch {
    return undefined;
  }
}

/** Garde la premiere occurrence de chaque serie, dans l'ordre donne. */
function dedupeById(list: readonly SeriesSummary[]): readonly SeriesSummary[] {
  const seen = new Set<string>();
  return list.filter((one) => {
    if (seen.has(one.providerId)) return false;
    seen.add(one.providerId);
    return true;
  });
}

export async function alsoByCreators(
  detail: SeriesDetail,
  limit = 6,
  locale: Locale = DEFAULT_LOCALE,
): Promise<readonly SeriesSummary[]> {
  const creators = detail.creators ?? [];
  if (creators.length === 0) return [];

  const lists = await Promise.all(
    creators.slice(0, 2).map(async (creator) => {
      try {
        return await throughCreator(keyIn(locale, creator.providerId), () =>
          getProvider(locale).seriesByCreator(creator.providerId),
        );
      } catch {
        return [];
      }
    }),
  );

  const seen = new Set<string>([detail.providerId]);
  const out: SeriesSummary[] = [];
  for (const series of lists.flat()) {
    if (seen.has(series.providerId)) continue;
    // Meme regle de vitrine qu'ailleurs : on ne met pas en avant un journal televise.
    if (series.kind !== undefined && !isShowcased(series.kind)) continue;
    // 🔴 **Sans affiche, la vignette est un rectangle noir.** Vu en bas de la fiche
    // « Breaking Bad » le 2026-08-12 : la rangee « Du meme createur » rendait **six cadres
    // vides** surmontant six titres — les credits d'un createur remontent des pilotes jamais
    // diffuses et des programmes obscurs, dont TMDB n'a aucune image.
    //
    // ⚠️ Ce n'est pas le meme cas que `poster-void`, qui occupe la place d'une affiche
    // manquante **dans une liste qu'on a demandee**. Ici la liste est une suggestion : une
    // entree que le produit ne sait pas montrer n'a rien a y faire, et son titre seul ne
    // donne a personne une raison de cliquer.
    if (series.posterPath === undefined) continue;
    seen.add(series.providerId);
    out.push(series);
  }
  return out.slice(0, limit);
}

/** Tailles d'affiche proposees par le CDN de TMDB, avec leur largeur en pixels. */
const POSTER_SIZES = { w154: 154, w185: 185, w342: 342, w500: 500 } as const;
export type PosterSize = keyof typeof POSTER_SIZES;

/**
 * Rapport hauteur/largeur d'une affiche de serie : 3 pour 2.
 *
 * Constant chez TMDB, ce qui permet de **declarer les dimensions sans charger
 * l'image**. Sans elles, le navigateur ne reserve pas la place et la page saute quand
 * les affiches arrivent — un decalage de mise en page, l'un des trois indicateurs
 * que Google mesure, et donc une perte seche sur le canal d'acquisition n°1.
 */
const POSTER_ASPECT = 3 / 2;

/** URL d'une affiche sur le CDN de TMDB. Jamais servie par nous — `next.config.ts`. */
export function posterUrl(
  path: string | undefined,
  size: PosterSize = 'w342',
): string | undefined {
  if (path === undefined) return undefined;
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

/** Dimensions a declarer pour une affiche, afin que le navigateur reserve la place. */
export function posterDimensions(size: PosterSize): { width: number; height: number } {
  const width = POSTER_SIZES[size];
  return { width, height: Math.round(width * POSTER_ASPECT) };
}

/* ⚠️ **Il n'y a pas de `profileUrl`, et c'est deliberé** (2026-08-11). Un portrait TMDB se
   sert depuis le meme CDN, sous les memes noms de taille (`w185` est declare ci-dessus) et au
   meme rapport 1,5 : `posterUrl(profilePath, 'w185')` rend exactement l'URL qu'une fonction
   dediee construirait. Une seconde fonction n'aurait ajoute qu'un endroit de plus a corriger
   le jour ou le CDN change d'adresse — le defaut que ce depot a paye trois fois. */

/** ⚠️ **Pas les memes que celles des affiches** : `w342` n'existe pas pour une banniere,
    `w780` n'existe pas pour une affiche. Deriver l'une de l'autre sert un 404. */
const BACKDROP_SIZES = { w300: 300, w780: 780, w1280: 1280 } as const;
export type BackdropSize = keyof typeof BACKDROP_SIZES;

/** Rapport hauteur/largeur d'une banniere : 9 pour 16. Constant chez TMDB, comme le 2:3. */
const BACKDROP_ASPECT = 9 / 16;

/** URL d'une banniere sur le CDN de TMDB. Etait fabriquee a la main dans `ChooseArtwork`. */
export function backdropUrl(
  path: string | undefined,
  size: BackdropSize = 'w780',
): string | undefined {
  if (path === undefined) return undefined;
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

/** Dimensions a declarer : sans elles, la page saute a l'arrivee de sa plus grande image. */
export function backdropDimensions(size: BackdropSize): { width: number; height: number } {
  const width = BACKDROP_SIZES[size];
  return { width, height: Math.round(width * BACKDROP_ASPECT) };
}
