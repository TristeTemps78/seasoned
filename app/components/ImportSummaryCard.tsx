'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useT } from '@/app/i18n/LocaleProvider';
import { shareInk } from '@/app/components/shareInk';
import { formatCommitment } from '@/lib/format';
import { pathIn } from '@/lib/routes';
import { PRODUCT_NAME } from '@/lib/site';
import type { ImportSummary } from '@/src/domain/import';

const WIDTH = 1200;
const HEIGHT = 630;

/**
 * Instant, 100% client-side shareable summary card shown right after importing an
 * export file (TV Time, Trakt, Simkl, or Voltface). Works without an account and
 * renders its downloadable PNG locally on a canvas, zero server calls.
 */
export function ImportSummaryCard({ summary }: { readonly summary: ImportSummary }) {
  const tr = useT();
  const { t, tn, n: num, locale } = tr;
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  if (summary.series <= 0) return null;

  const hasEpisodes = summary.episodes > 0;
  const watchTimeText = hasEpisodes
    ? `~ ${formatCommitment(summary.estimatedMinutes, tr)}`
    : t('convert.summary.noEpisodes');
  const eveningsText = hasEpisodes
    ? tn('convert.summary.evenings', summary.evenings)
    : undefined;
  const completedDroppedText = t('convert.summary.completedDroppedValue', {
    completed: num(summary.completed),
    dropped: num(summary.dropped),
  });
  const shareUrl = `https://www.voltface.app${pathIn('/convertir', locale)}`;

  const copySummary = async () => {
    const text =
      hasEpisodes && eveningsText !== undefined
        ? t('convert.summary.shareLine', {
            series: num(summary.series),
            episodes: num(summary.episodes),
            time: watchTimeText,
            evenings: eveningsText,
            completed: num(summary.completed),
            dropped: num(summary.dropped),
            url: shareUrl,
          })
        : t('convert.summary.shareLineShort', {
            series: num(summary.series),
            completed: num(summary.completed),
            dropped: num(summary.dropped),
            url: shareUrl,
          });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const downloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const ctx = canvas.getContext('2d');
    if (ctx === null) return;

    const ink = shareInk();
    ctx.fillStyle = ink.ink;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Top volt accent bar
    ctx.fillStyle = ink.volt;
    ctx.fillRect(0, 0, WIDTH, 6);

    ctx.fillStyle = ink.muted;
    ctx.font = '600 22px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(PRODUCT_NAME.toUpperCase(), 72, 84);

    ctx.fillStyle = ink.text;
    ctx.font = '700 48px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(t('convert.summary.cardCaption'), 72, 148);

    const tiles = [
      { label: t('convert.summary.series'), value: num(summary.series), sub: '' },
      {
        label: t('convert.summary.episodes'),
        value: hasEpisodes ? num(summary.episodes) : '-',
        sub: '',
      },
      {
        label: t('convert.summary.watchTime'),
        value: watchTimeText,
        sub: eveningsText ?? '',
      },
      {
        label: t('convert.summary.completedDropped'),
        value: `${num(summary.completed)} / ${num(summary.dropped)}`,
        sub: completedDroppedText,
      },
    ];

    const cardWidth = (WIDTH - 144 - 36) / 2;
    const cardHeight = 148;
    for (const [index, tile] of tiles.entries()) {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = 72 + col * (cardWidth + 36);
      const y = 196 + row * (cardHeight + 24);

      ctx.fillStyle = ink.surface;
      ctx.beginPath();
      ctx.roundRect(x, y, cardWidth, cardHeight, 12);
      ctx.fill();

      ctx.fillStyle = index === 2 ? ink.volt : ink.muted;
      ctx.fillRect(x, y, cardWidth, 3);

      ctx.fillStyle = ink.muted;
      ctx.font = '600 20px ui-sans-serif, system-ui, sans-serif';
      ctx.fillText(tile.label.toUpperCase(), x + 28, y + 46);

      ctx.fillStyle = ink.text;
      ctx.font = '700 40px ui-monospace, SFMono-Regular, monospace';
      ctx.fillText(truncate(ctx, tile.value, cardWidth - 56), x + 28, y + 100);

      if (tile.sub.length > 0) {
        ctx.fillStyle = ink.muted;
        ctx.font = '400 20px ui-sans-serif, system-ui, sans-serif';
        ctx.fillText(truncate(ctx, tile.sub, cardWidth - 56), x + 28, y + 130);
      }
    }

    if (summary.titles.length > 0) {
      ctx.fillStyle = ink.muted;
      ctx.font = '400 22px ui-sans-serif, system-ui, sans-serif';
      ctx.fillText(
        truncate(
          ctx,
          t('convert.summary.cardIncluding', { titles: summary.titles.join(', ') }),
          WIDTH - 144,
        ),
        72,
        HEIGHT - 74,
      );
    }

    ctx.fillStyle = ink.muted;
    ctx.font = '500 22px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(shareUrl.replace(/^https?:\/\//, ''), 72, HEIGHT - 34);

    canvas.toBlob((blob) => {
      if (blob === null) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'voltface-export-summary.png';
      link.click();
      URL.revokeObjectURL(url);
      setDownloaded(true);
    }, 'image/png');
  };

  return (
    <section
      className="card panel-lit space-y-4"
      aria-label={t('convert.summary.title')}
    >
      <div className="space-y-1">
        <h2 className="card-title">{t('convert.summary.title')}</h2>
        <p className="meta-sm">{t('convert.summary.subtitle')}</p>
      </div>

      <dl className="series-measures">
        <div className="tile">
          <dt className="label">{t('convert.summary.series')}</dt>
          <dd className="tile-value">{num(summary.series)}</dd>
        </div>
        <div className="tile">
          <dt className="label">{t('convert.summary.episodes')}</dt>
          <dd className="tile-value">{hasEpisodes ? num(summary.episodes) : '—'}</dd>
        </div>
        <div className="tile panel-lit">
          <dt className="label">{t('convert.summary.watchTime')}</dt>
          <dd className="tile-value">{watchTimeText}</dd>
          {eveningsText !== undefined ? <dd className="meta-sm mt-1">{eveningsText}</dd> : null}
        </div>
        <div className="tile">
          <dt className="label">{t('convert.summary.completedDropped')}</dt>
          <dd className="tile-value">{`${num(summary.completed)} / ${num(summary.dropped)}`}</dd>
          <dd className="meta-sm mt-1">{completedDroppedText}</dd>
        </div>
      </dl>

      {summary.titles.length > 0 ? (
        <p className="meta-sm">
          {t('convert.summary.cardIncluding', { titles: summary.titles.join(', ') })}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => void copySummary()} className="btn">
          {t('convert.summary.copy')}
        </button>
        <button type="button" onClick={downloadPng} className="btn">
          {t('convert.summary.download')}
        </button>
        <Link href={pathIn('/moi', locale)} className="btn btn-primary">
          {t('convert.summary.openLibrary')}
        </Link>
      </div>

      {copied || downloaded ? (
        <p aria-live="polite" className="meta-sm text-(--color-live)">
          {copied ? t('convert.summary.copied') : null}
          {copied && downloaded ? ' ' : null}
          {downloaded ? t('convert.summary.downloaded') : null}
        </p>
      ) : null}
    </section>
  );
}

function truncate(ctx: CanvasRenderingContext2D, text: string, max: number): string {
  if (ctx.measureText(text).width <= max) return text;
  let cut = text;
  while (cut.length > 4 && ctx.measureText(`${cut}…`).width > max) {
    cut = cut.slice(0, -1);
  }
  return `${cut}…`;
}
