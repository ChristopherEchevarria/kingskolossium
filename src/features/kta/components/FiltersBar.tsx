/***
 * Path: /kingskolossium/src/features/kta/components/FiltersBar.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Selection bar shown above every KTA Insight view: which tournaments the stats use
 *   (a checklist, kept in the URL as ?t=), the selected ones as removable chips, and the event-tag chips
 *   (Touch, Kelerog, Tal Kasha) as shortcuts that add or remove all tournaments with that tag. Team pages also
 *   show the team search here; tournaments the team played are marked in the checklist.
 * Updated: 01Dec2026 - tournament picker on the landing page too (every tournament); search can be hidden.
 * Updated: 01Dec2026 - multi-tournament selection (useSelection); tags became selection shortcuts.
 ***/

import { useEffect, useRef, useState } from 'react';
import { useSelection } from '../hooks/useSelection';
import { tagLabel, useKtaT } from '../i18n';
import { TeamSearch } from './TeamSearch';

const CHIP_LIMIT = 4;   // past this many, the bar shows the count only

function formatDate(iso: string | null): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

interface FiltersBarProps {
  onTeamSelect:      (teamId: number) => void;
  showSearch?:       boolean;            // the landing page has its own team lookup (Teams view)
  teamTournamentIds?: number[];           // on a team page: the tournaments the team played
}

export function FiltersBar({ onTeamSelect, showSearch = true, teamTournamentIds = [] }: FiltersBarProps) {
  const t = useKtaT();
  const sel = useSelection();
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const tags = [...new Set(sel.tournaments.flatMap((tr) => tr.tags))].sort();
  const byId = Object.fromEntries(sel.tournaments.map((tr) => [tr.tournament_id, tr]));
  const label = sel.isAll
    ? t('selAll', { n: sel.tournaments.length })
    : t('selSome', { n: sel.selected.length, total: sel.tournaments.length });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3 items-center">
        {showSearch && <TeamSearch onSelect={onTeamSelect} />}

        <div ref={boxRef} className="relative">
          <button type="button" className="kta-select min-w-[240px] text-left" onClick={() => setOpen((o) => !o)}
                  aria-expanded={open}>
            {label} ▾
          </button>
          {open && (
            <div className="kta-sel__menu">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="kta-small kta-lilac uppercase font-bold">{t('selChoose')}</span>
                <button type="button" className="kta-chip" onClick={sel.selectAll}>{t('selSelectAll')}</button>
              </div>
              <ul className="flex flex-col gap-1">
                {sel.tournaments.map((tr) => {
                  const checked = sel.effective.includes(tr.tournament_id);
                  const played = teamTournamentIds.includes(tr.tournament_id);
                  return (
                    <li key={tr.tournament_id} className="kta-sel__item">
                      <label className="flex items-center gap-2 flex-1 cursor-pointer min-w-0">
                        <input type="checkbox" checked={checked} onChange={() => sel.toggle(tr.tournament_id)} />
                        <span className="truncate">{tr.title ?? tr.name}</span>
                        {played && <span className="kta-sel__dot" title={t('selTeamPlayed')} />}
                      </label>
                      <span className="kta-small kta-muted whitespace-nowrap">{formatDate(tr.start_date)}</span>
                      {tr.tags.map((tag) => <span key={tag} className="kta-small kta-lilac">{tagLabel(t, tag)}</span>)}
                      <button type="button" className="kta-sel__only" onClick={() => sel.only(tr.tournament_id)}>
                        {t('selOnly')}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="flex justify-end mt-2">
                <button type="button" className="kta-chip" onClick={() => setOpen(false)}>{t('selDone')}</button>
              </div>
            </div>
          )}
        </div>

        {!sel.isAll && sel.selected.length <= CHIP_LIMIT && sel.selected.map((id) => (
          <span key={id} className="kta-chip kta-sel__picked">
            {byId[id]?.title ?? byId[id]?.name ?? id}
            {sel.selected.length > 1 && (
              <button type="button" aria-label="×" onClick={() => sel.toggle(id)}>✕</button>
            )}
          </span>
        ))}
        {!sel.isAll && (
          <button type="button" className="kta-small kta-lilac underline" onClick={sel.selectAll}>
            {t('selReset')}
          </button>
        )}
      </div>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="kta-small kta-muted uppercase mr-1">{t('eventsIncluded')}</span>
          {tags.map((tag) => {
            const state = sel.tagState(tag);
            return (
              <button
                key={tag}
                type="button"
                className={`kta-chip ${state === 'off' ? 'kta-chip--off' : ''} ${state === 'partial' ? 'kta-chip--partial' : ''}`}
                onClick={() => sel.toggleTag(tag)}
                aria-pressed={state === 'on'}
              >
                {tagLabel(t, tag)}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default FiltersBar;
