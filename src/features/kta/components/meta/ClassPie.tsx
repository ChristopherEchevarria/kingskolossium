/***
 * Path: /kingskolossium/src/features/kta/components/meta/ClassPie.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: "Top 10 classes" pie (donut) of the share of picks. The 10 most picked classes get
 *   their own slice and colour; the rest are folded into "Other classes" (the class table below lists every
 *   class). Every slice is named in the legend with its class head and %,
 *   so identity never rests on colour alone. Hover (or focus) a slice or legend row to see its numbers;
 *   click one to open that class's report.
 * Updated: 01Dec2026 - top 10 classes (was 7).
 ***/

import { useState } from 'react';
import type { KtaMetaClass } from '../../../../api/kta';
import { useBreedLookup } from '../../hooks/useBreedLookup';
import { useKtaT } from '../../i18n';
import { ClassIcon } from '../ClassIcon';
import { OTHER_COLOR, SLICE_COLORS, pct } from './MetaBits';

const NAMED_SLICES = SLICE_COLORS.length;   // 10
const SIZE = 240;
const R_OUT = 112;
const R_IN = 66;

interface Slice {
  key:      string;
  breedId:  number | null;   // null = "Other classes"
  picks:    number;
  share:    number;
  color:    string;
}

function arcPath(start: number, end: number): string {
  // angles in radians, 0 = 12 o'clock, clockwise
  const c = SIZE / 2;
  const pt = (r: number, a: number) => [c + r * Math.sin(a), c - r * Math.cos(a)];
  const large = end - start > Math.PI ? 1 : 0;
  const [x1, y1] = pt(R_OUT, start);
  const [x2, y2] = pt(R_OUT, end);
  const [x3, y3] = pt(R_IN, end);
  const [x4, y4] = pt(R_IN, start);
  return `M${x1},${y1} A${R_OUT},${R_OUT} 0 ${large} 1 ${x2},${y2} L${x3},${y3} A${R_IN},${R_IN} 0 ${large} 0 ${x4},${y4} Z`;
}

interface ClassPieProps {
  classes:    KtaMetaClass[];   // most picked first
  totalPicks: number;
  selected:   number | null;
  onSelect:   (breedId: number) => void;
}

export function ClassPie({ classes, totalPicks, selected, onSelect }: ClassPieProps) {
  const t = useKtaT();
  const lookup = useBreedLookup();
  const [hover, setHover] = useState<string | null>(null);

  const named = classes.slice(0, NAMED_SLICES);
  const rest = classes.slice(NAMED_SLICES);
  const slices: Slice[] = named.map((c, i) => ({
    key: String(c.breed_id), breedId: c.breed_id, picks: c.picks, share: c.share, color: SLICE_COLORS[i],
  }));
  if (rest.length) {
    const picks = rest.reduce((n, c) => n + c.picks, 0);
    slices.push({ key: 'other', breedId: null, picks, share: totalPicks ? (100 * picks) / totalPicks : 0,
                  color: OTHER_COLOR });
  }

  let angle = 0;
  const arcs = slices.map((s) => {
    const sweep = totalPicks ? (2 * Math.PI * s.picks) / totalPicks : 0;
    const arc = { ...s, start: angle, end: angle + sweep };
    angle += sweep;
    return arc;
  });

  const label = (s: Slice) => (s.breedId === null ? t('pieOther') : lookup(s.breedId).name);
  const focus = slices.find((s) => s.key === hover) ?? slices.find((s) => s.breedId === selected) ?? null;

  return (
    <div className="kta-panel p-4 flex flex-col gap-3">
      <h4 className="kta-small kta-lilac uppercase font-bold">{t('pieTitle')}</h4>
      <div className="flex flex-wrap items-center gap-6">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} width={SIZE} height={SIZE} role="img" aria-label={t('pieTitle')}
             className="flex-shrink-0">
          {arcs.map((a) => (
            <path
              key={a.key}
              d={arcPath(a.start, Math.max(a.start + 0.0001, a.end - 0.0001))}
              fill={a.color}
              stroke="#2b1f38"                       /* 2px surface gap between slices */
              strokeWidth={2}
              opacity={focus && focus.key !== a.key ? 0.45 : 1}
              className={a.breedId !== null ? 'kta-pie__slice kta-pie__slice--click' : 'kta-pie__slice'}
              tabIndex={0}
              onMouseEnter={() => setHover(a.key)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(a.key)}
              onBlur={() => setHover(null)}
              onClick={() => a.breedId !== null && onSelect(a.breedId)}
              onKeyDown={(e) => { if (e.key === 'Enter' && a.breedId !== null) onSelect(a.breedId); }}
            >
              <title>{`${label(a)}: ${pct(a.share)} (${a.picks} ${t('piePicks')})`}</title>
            </path>
          ))}
          {/* centre: the focused slice, else the total */}
          <text x={SIZE / 2} y={SIZE / 2 - 4} textAnchor="middle" className="kta-pie__big">
            {focus ? pct(focus.share) : totalPicks.toLocaleString()}
          </text>
          <text x={SIZE / 2} y={SIZE / 2 + 18} textAnchor="middle" className="kta-pie__small">
            {focus ? label(focus) : t('piePicks')}
          </text>
        </svg>

        <ul className="flex flex-col gap-1 min-w-[200px] flex-1">
          {slices.map((s) => (
            <li key={s.key}>
              <button
                type="button"
                className={`kta-pie__legend ${s.breedId !== null && s.breedId === selected ? 'kta-pie__legend--on' : ''}`}
                onMouseEnter={() => setHover(s.key)}
                onMouseLeave={() => setHover(null)}
                onClick={() => s.breedId !== null && onSelect(s.breedId)}
                disabled={s.breedId === null}
              >
                <span className="kta-pie__swatch" style={{ background: s.color }} />
                {s.breedId !== null
                  ? <ClassIcon breedId={s.breedId} size={26} />
                  : <span style={{ width: 26 }} />}
                <span className="flex-1 text-left truncate">{label(s)}</span>
                <span className="kta-num font-bold">{pct(s.share)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default ClassPie;
