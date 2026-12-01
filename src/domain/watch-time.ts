/**
 * Honest whole-episode TV series watch-time and evenings math.
 *
 * Viewers do not pause in the middle of an episode when their evening budget runs out.
 * Dividing total runtime by evening minutes undercounts real evenings whenever an extra
 * episode would spill past the budget (e.g. 47 min episodes in a 90 min evening fit 1
 * whole episode per night, not 1.91).
 *
 * Pure domain module: no network, no clock, no framework, no locale strings.
 */

import type { RealStatus } from './status';

export const MIN_EPISODES = 1;
export const MAX_EPISODES = 500;
export const MIN_EPISODE_MINUTES = 15;
export const MAX_EPISODE_MINUTES = 120;
export const MIN_EVENING_MINUTES = 30;
export const MAX_EVENING_MINUTES = 240;
export const MIN_EVENINGS_PER_WEEK = 1;
export const MAX_EVENINGS_PER_WEEK = 7;

export interface WatchTimeInput {
  readonly episodes: number;
  readonly episodeMinutes: number;
  readonly eveningMinutes: number;
  readonly eveningsPerWeek: number;
}

export const DEFAULT_WATCH_TIME_INPUT: WatchTimeInput = {
  episodes: 24,
  episodeMinutes: 45,
  eveningMinutes: 90,
  eveningsPerWeek: 4,
};

export interface WatchTimeResult {
  readonly input: WatchTimeInput;
  /** Exact total runtime in minutes. */
  readonly totalMinutes: number;
  /** Whole hours component of total runtime. */
  readonly totalHours: number;
  /** Remaining minutes (0-59) of total runtime. */
  readonly remainingMinutes: number;
  /**
   * Whole episodes watched per evening.
   * Always at least 1: when a single episode exceeds the evening budget,
   * `exceedsBudget` is `true` and `overflowMinutes` reports the extra minutes.
   */
  readonly episodesPerEvening: number;
  /** True when a single episode is longer than the evening budget. */
  readonly exceedsBudget: boolean;
  /** Extra minutes needed per evening when `exceedsBudget` is true, else 0. */
  readonly overflowMinutes: number;
  /** Actual minutes spent on a full evening at whole episodes. */
  readonly minutesPerEvening: number;
  /** Total evenings required watching whole episodes only. */
  readonly evenings: number;
  /** Exact weeks at the chosen `eveningsPerWeek` pace. */
  readonly weeks: number;
  /** Whole weeks component of the calendar duration. */
  readonly fullWeeks: number;
  /** Extra evenings beyond `fullWeeks` (0 to `eveningsPerWeek - 1`). */
  readonly extraEvenings: number;
  /** Approximate calendar days from start to finish at the chosen pace. */
  readonly calendarDays: number;
}

export interface ShowPreset {
  /** TMDB provider ID matching `lib/evergreen-series.ts` and `/serie/<id>`. */
  readonly providerId: string;
  readonly title: string;
  readonly episodes: number;
  readonly episodeMinutes: number;
  readonly status: Extract<RealStatus, 'ended' | 'between_seasons' | 'airing'>;
}

/**
 * Twelve iconic shows with accurate episode counts, average runtimes, production status,
 * and direct Voltface `/serie/<id>` dossier links.
 */
export const SHOW_PRESETS: readonly ShowPreset[] = [
  { providerId: '95480', title: 'Slow Horses', episodes: 36, episodeMinutes: 47, status: 'between_seasons' },
  { providerId: '87108', title: 'Chernobyl', episodes: 5, episodeMinutes: 65, status: 'ended' },
  { providerId: '95396', title: 'Severance', episodes: 19, episodeMinutes: 50, status: 'between_seasons' },
  { providerId: '136315', title: 'The Bear', episodes: 38, episodeMinutes: 34, status: 'between_seasons' },
  { providerId: '70523', title: 'Dark', episodes: 26, episodeMinutes: 56, status: 'ended' },
  { providerId: '1396', title: 'Breaking Bad', episodes: 62, episodeMinutes: 47, status: 'ended' },
  { providerId: '76331', title: 'Succession', episodes: 39, episodeMinutes: 60, status: 'ended' },
  { providerId: '1438', title: 'The Wire', episodes: 60, episodeMinutes: 59, status: 'ended' },
  { providerId: '66732', title: 'Stranger Things', episodes: 42, episodeMinutes: 58, status: 'ended' },
  { providerId: '106379', title: 'Fallout', episodes: 16, episodeMinutes: 58, status: 'between_seasons' },
  { providerId: '126308', title: 'Shogun', episodes: 10, episodeMinutes: 60, status: 'between_seasons' },
  { providerId: '67070', title: 'Fleabag', episodes: 12, episodeMinutes: 26, status: 'ended' },
];

function clampInt(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

/** Sanitize and clamp user inputs to valid calculator bounds. */
export function normalizeWatchTimeInput(raw: WatchTimeInput): WatchTimeInput {
  return {
    episodes: clampInt(raw.episodes, MIN_EPISODES, MAX_EPISODES, DEFAULT_WATCH_TIME_INPUT.episodes),
    episodeMinutes: clampInt(
      raw.episodeMinutes,
      MIN_EPISODE_MINUTES,
      MAX_EPISODE_MINUTES,
      DEFAULT_WATCH_TIME_INPUT.episodeMinutes,
    ),
    eveningMinutes: clampInt(
      raw.eveningMinutes,
      MIN_EVENING_MINUTES,
      MAX_EVENING_MINUTES,
      DEFAULT_WATCH_TIME_INPUT.eveningMinutes,
    ),
    eveningsPerWeek: clampInt(
      raw.eveningsPerWeek,
      MIN_EVENINGS_PER_WEEK,
      MAX_EVENINGS_PER_WEEK,
      DEFAULT_WATCH_TIME_INPUT.eveningsPerWeek,
    ),
  };
}

/**
 * Compute honest whole-episode watch time, evenings needed, and calendar pace.
 */
export function calculateWatchTime(raw: WatchTimeInput): WatchTimeResult {
  const input = normalizeWatchTimeInput(raw);
  const totalMinutes = input.episodes * input.episodeMinutes;
  const totalHours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  const fittedPerEvening = Math.floor(input.eveningMinutes / input.episodeMinutes);
  const exceedsBudget = fittedPerEvening === 0;
  const episodesPerEvening = exceedsBudget ? 1 : Math.min(input.episodes, fittedPerEvening);
  const overflowMinutes = exceedsBudget ? input.episodeMinutes - input.eveningMinutes : 0;
  const minutesPerEvening = episodesPerEvening * input.episodeMinutes;
  const evenings = exceedsBudget ? input.episodes : Math.ceil(input.episodes / fittedPerEvening);

  const weeks = evenings / input.eveningsPerWeek;
  const fullWeeks = Math.floor(evenings / input.eveningsPerWeek);
  const extraEvenings = evenings % input.eveningsPerWeek;
  const calendarDays = evenings === 1 ? 1 : Math.ceil(weeks * 7);

  return {
    input,
    totalMinutes,
    totalHours,
    remainingMinutes,
    episodesPerEvening,
    exceedsBudget,
    overflowMinutes,
    minutesPerEvening,
    evenings,
    weeks,
    fullWeeks,
    extraEvenings,
    calendarDays,
  };
}
