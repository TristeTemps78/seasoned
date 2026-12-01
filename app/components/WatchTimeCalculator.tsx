'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { useT } from '@/app/i18n/LocaleProvider';
import { statusLabel } from '@/lib/format';
import { calculatorPath, seriesPath } from '@/lib/routes';
import {
  calculateWatchTime,
  DEFAULT_WATCH_TIME_INPUT,
  MAX_EPISODE_MINUTES,
  MAX_EPISODES,
  MAX_EVENING_MINUTES,
  MAX_EVENINGS_PER_WEEK,
  MIN_EPISODE_MINUTES,
  MIN_EPISODES,
  MIN_EVENING_MINUTES,
  MIN_EVENINGS_PER_WEEK,
  SHOW_PRESETS,
  type ShowPreset,
  type WatchTimeResult,
} from '@/src/domain/watch-time';

const QUICK_BUDGETS = [60, 90, 120, 150] as const;

function formatRuntime(
  hours: number,
  minutes: number,
  tr: ReturnType<typeof useT>,
): string {
  const { t, n } = tr;
  if (hours <= 0) return t('calc.results.minutesOnly', { m: n(minutes) });
  if (minutes === 0) return t('calc.results.hoursOnly', { h: n(hours) });
  return t('calc.results.hoursMinutes', { h: n(hours), m: n(minutes) });
}

function formatCalendarDuration(
  result: WatchTimeResult,
  tr: ReturnType<typeof useT>,
): string {
  const { t, tn } = tr;
  if (result.fullWeeks === 0) return t('calc.results.underWeek');
  const weeksText = tn('calc.results.weeksOnly', result.fullWeeks);
  if (result.extraEvenings === 0) return weeksText;
  return t('calc.results.weeksAndEvenings', {
    weeks: weeksText,
    evenings: tn('calc.results.eveningsValue', result.extraEvenings),
  });
}

/**
 * Interactive client-side TV series watch-time and evenings calculator.
 *
 * Uses honest whole-episode math: viewers finish the episode they start rather
 * than stopping mid-episode when their evening budget ends.
 */
export function WatchTimeCalculator() {
  const tr = useT();
  const { t, tn, n: num, locale } = tr;
  const baseId = useId();

  const [episodes, setEpisodes] = useState(DEFAULT_WATCH_TIME_INPUT.episodes);
  const [episodeMinutes, setEpisodeMinutes] = useState(DEFAULT_WATCH_TIME_INPUT.episodeMinutes);
  const [eveningMinutes, setEveningMinutes] = useState(DEFAULT_WATCH_TIME_INPUT.eveningMinutes);
  const [eveningsPerWeek, setEveningsPerWeek] = useState(DEFAULT_WATCH_TIME_INPUT.eveningsPerWeek);
  const [selectedPresetId, setSelectedPresetId] = useState<string | undefined>(undefined);
  const [copied, setCopied] = useState(false);

  const activePreset = SHOW_PRESETS.find((preset) => preset.providerId === selectedPresetId);
  const result = calculateWatchTime({
    episodes,
    episodeMinutes,
    eveningMinutes,
    eveningsPerWeek,
  });

  const runtimeText = formatRuntime(result.totalHours, result.remainingMinutes, tr);
  const perEveningText = tn('calc.results.episodesPerEvening', result.episodesPerEvening);
  const eveningsText = tn('calc.results.eveningsValue', result.evenings);
  const durationText = formatCalendarDuration(result, tr);
  const shareUrl = `https://www.voltface.app${calculatorPath(locale)}`;

  const selectPreset = (preset: ShowPreset) => {
    setEpisodes(preset.episodes);
    setEpisodeMinutes(preset.episodeMinutes);
    setSelectedPresetId(preset.providerId);
    setCopied(false);
  };

  const updateEpisodes = (value: number) => {
    if (!Number.isFinite(value)) return;
    setEpisodes(value);
    setSelectedPresetId(undefined);
    setCopied(false);
  };

  const updateEpisodeMinutes = (value: number) => {
    if (!Number.isFinite(value)) return;
    setEpisodeMinutes(value);
    setSelectedPresetId(undefined);
    setCopied(false);
  };

  const updateEveningMinutes = (value: number) => {
    if (!Number.isFinite(value)) return;
    setEveningMinutes(value);
    setCopied(false);
  };

  const updateEveningsPerWeek = (value: number) => {
    if (!Number.isFinite(value)) return;
    setEveningsPerWeek(value);
    setCopied(false);
  };

  const copySummary = async () => {
    const vars = {
      episodes: num(result.input.episodes),
      episodeMin: num(result.input.episodeMinutes),
      runtime: runtimeText,
      evenings: eveningsText,
      perEvening: perEveningText,
      duration: durationText,
      pace: num(result.input.eveningsPerWeek),
      url: shareUrl,
    };
    const text = activePreset
      ? t('calc.share.lineWithShow', { ...vars, title: activePreset.title })
      : t('calc.share.lineCustom', vars);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const episodesId = `${baseId}-episodes`;
  const episodeMinId = `${baseId}-episode-min`;
  const eveningMinId = `${baseId}-evening-min`;
  const perWeekId = `${baseId}-per-week`;

  return (
    <div className="space-y-8">
      <section className="card space-y-5" aria-label={t('calc.inputs.title')}>
        <h2 className="card-title">{t('calc.inputs.title')}</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor={episodesId} className="label block">
              {t('calc.inputs.episodes')}
            </label>
            <input
              id={episodesId}
              type="number"
              inputMode="numeric"
              min={MIN_EPISODES}
              max={MAX_EPISODES}
              value={episodes}
              onChange={(e) => updateEpisodes(e.currentTarget.valueAsNumber)}
              className="field numeric"
            />
            <input
              type="range"
              min={MIN_EPISODES}
              max={MAX_EPISODES}
              value={result.input.episodes}
              aria-label={t('calc.inputs.episodes')}
              onChange={(e) => updateEpisodes(e.currentTarget.valueAsNumber)}
              className="w-full accent-(--color-volt)"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor={episodeMinId} className="label block">
              {t('calc.inputs.episodeMinutes')}
            </label>
            <input
              id={episodeMinId}
              type="number"
              inputMode="numeric"
              min={MIN_EPISODE_MINUTES}
              max={MAX_EPISODE_MINUTES}
              value={episodeMinutes}
              onChange={(e) => updateEpisodeMinutes(e.currentTarget.valueAsNumber)}
              className="field numeric"
            />
            <input
              type="range"
              min={MIN_EPISODE_MINUTES}
              max={MAX_EPISODE_MINUTES}
              value={result.input.episodeMinutes}
              aria-label={t('calc.inputs.episodeMinutes')}
              onChange={(e) => updateEpisodeMinutes(e.currentTarget.valueAsNumber)}
              className="w-full accent-(--color-volt)"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor={eveningMinId} className="label block">
              {t('calc.inputs.eveningMinutes')}
            </label>
            <input
              id={eveningMinId}
              type="number"
              inputMode="numeric"
              min={MIN_EVENING_MINUTES}
              max={MAX_EVENING_MINUTES}
              step={5}
              value={eveningMinutes}
              onChange={(e) => updateEveningMinutes(e.currentTarget.valueAsNumber)}
              className="field numeric"
            />
            <div className="flex flex-wrap gap-1.5">
              {QUICK_BUDGETS.map((minutes) => (
                <button
                  key={minutes}
                  type="button"
                  aria-pressed={result.input.eveningMinutes === minutes}
                  onClick={() => updateEveningMinutes(minutes)}
                  className="btn rounded-full"
                >
                  {t('calc.inputs.minUnit', { n: num(minutes) })}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor={perWeekId} className="label block">
              {t('calc.inputs.eveningsPerWeek')}
            </label>
            <input
              id={perWeekId}
              type="number"
              inputMode="numeric"
              min={MIN_EVENINGS_PER_WEEK}
              max={MAX_EVENINGS_PER_WEEK}
              value={eveningsPerWeek}
              onChange={(e) => updateEveningsPerWeek(e.currentTarget.valueAsNumber)}
              className="field numeric"
            />
            <input
              type="range"
              min={MIN_EVENINGS_PER_WEEK}
              max={MAX_EVENINGS_PER_WEEK}
              value={result.input.eveningsPerWeek}
              aria-label={t('calc.inputs.eveningsPerWeek')}
              onChange={(e) => updateEveningsPerWeek(e.currentTarget.valueAsNumber)}
              className="w-full accent-(--color-volt)"
            />
            <p className="meta-sm">{tn('calc.inputs.perWeekUnit', result.input.eveningsPerWeek)}</p>
          </div>
        </div>
      </section>

      <section className="card panel-lit space-y-4" aria-label={t('calc.results.title')}>
        <h2 className="card-title">{t('calc.results.title')}</h2>

        <dl className="series-measures">
          <div className="tile">
            <dt className="label">{t('calc.results.totalRuntime')}</dt>
            <dd className="tile-value">{runtimeText}</dd>
          </div>

          <div className="tile">
            <dt className="label">{t('calc.results.perEvening')}</dt>
            <dd className="tile-value">{perEveningText}</dd>
            <dd className="meta-sm mt-1">
              {t('calc.results.minutesPerEvening', { m: num(result.minutesPerEvening) })}
            </dd>
          </div>

          <div className="tile panel-lit">
            <dt className="label">{t('calc.results.eveningsNeeded')}</dt>
            <dd className="tile-value">{eveningsText}</dd>
          </div>

          <div className="tile">
            <dt className="label">{t('calc.results.calendarDuration')}</dt>
            <dd className="tile-value">{durationText}</dd>
            <dd className="meta-sm mt-1">
              {tn('calc.results.approxDays', result.calendarDays)}
            </dd>
          </div>
        </dl>

        {result.exceedsBudget ? (
          <p role="status" className="meta text-(--color-warn)">
            {t('calc.results.exceedsBudget', {
              episode: num(result.input.episodeMinutes),
              budget: num(result.input.eveningMinutes),
              overflow: num(result.overflowMinutes),
            })}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void copySummary()}
            className="btn btn-primary"
          >
            {t('calc.share.copy')}
          </button>

          {activePreset !== undefined ? (
            <Link href={seriesPath(activePreset.providerId, locale)} className="btn">
              {t('calc.presets.openDossier', { title: activePreset.title })}
            </Link>
          ) : null}
        </div>

        {copied ? (
          <p aria-live="polite" className="meta-sm text-(--color-live)">
            {t('calc.share.copied')}
          </p>
        ) : null}
      </section>

      <section className="band" aria-label={t('calc.presets.title')}>
        <h2 className="row-title">{t('calc.presets.title')}</h2>
        <p className="meta">{t('calc.presets.subtitle')}</p>

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SHOW_PRESETS.map((preset) => {
            const isSelected = activePreset?.providerId === preset.providerId;
            return (
              <li key={preset.providerId} className="panel p-3 flex flex-col justify-between gap-2">
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => selectPreset(preset)}
                  className="btn w-full flex-col items-start gap-0.5 text-left"
                >
                  <span className="font-semibold">{preset.title}</span>
                  <span className="meta-sm">
                    {t('calc.presets.meta', {
                      episodes: num(preset.episodes),
                      minutes: num(preset.episodeMinutes),
                      status: statusLabel(preset.status, tr),
                    })}
                  </span>
                </button>
                <Link
                  href={seriesPath(preset.providerId, locale)}
                  className="tap-line meta-sm hover:text-(--color-volt)"
                >
                  {t('calc.presets.openDossier', { title: preset.title })}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
