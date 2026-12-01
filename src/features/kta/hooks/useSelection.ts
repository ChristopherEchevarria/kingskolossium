/***
 * Path: /kingskolossium/src/features/kta/hooks/useSelection.ts
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: The tournament selection of KTA Insight, kept in the URL (?t=252,262,264) so any
 *   view can be shared. No ?t= (or every tournament ticked) means all tournaments. Every view - Class & Meta,
 *   Top 10, Tournament Hub, team pages - reads `filters` from here, so they all show the same tournaments.
 *   Event tags (Touch, Kelerog, Tal Kasha) are shortcuts that add or remove all tournaments with that tag.
 ***/

import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { KtaFilters, KtaTournament } from '../../../api/kta';
import { useKtaTournaments } from './useKta';

export type TagState = 'on' | 'off' | 'partial';

function parseIds(raw: string | null): number[] {
  if (!raw) return [];
  return [...new Set(raw.split(',').map((x) => x.trim()).filter((x) => /^\d+$/.test(x)).map(Number))];
}

export interface Selection {
  tournaments: KtaTournament[];   // every tournament, newest first
  selected:    number[];          // ids in the URL (empty = all)
  effective:   number[];          // ids actually shown
  isAll:       boolean;
  filters:     KtaFilters;
  setSelection: (ids: number[]) => void;
  toggle:       (id: number) => void;
  only:         (id: number) => void;
  selectAll:    () => void;
  toggleTag:    (tag: string) => void;
  tagState:     (tag: string) => TagState;
}

export function useSelection(): Selection {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: tournaments = [] } = useKtaTournaments();
  const allIds = useMemo(() => tournaments.map((t) => t.tournament_id), [tournaments]);
  const raw = searchParams.get('t');

  // unknown ids are dropped once the list is known; a selection of everything is "all"
  const selected = useMemo(() => {
    const ids = parseIds(raw);
    const known = allIds.length ? ids.filter((id) => allIds.includes(id)) : ids;
    return allIds.length && known.length === allIds.length ? [] : known.sort((a, b) => a - b);
  }, [raw, allIds]);
  const effective = useMemo(() => (selected.length ? selected : allIds), [selected, allIds]);
  const filters: KtaFilters = useMemo(() => ({ tournamentIds: selected }), [selected]);

  const setSelection = useCallback((ids: number[]) => {
    const unique = [...new Set(ids)].sort((a, b) => a - b);
    const next = new URLSearchParams(searchParams);
    if (unique.length === 0 || (allIds.length > 0 && unique.length >= allIds.length)) next.delete('t');
    else next.set('t', unique.join(','));
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams, allIds]);

  const toggle = useCallback((id: number) => {
    if (effective.includes(id)) {
      const rest = effective.filter((x) => x !== id);
      if (rest.length) setSelection(rest);            // at least one tournament stays selected
    } else {
      setSelection([...effective, id]);
    }
  }, [effective, setSelection]);

  const tagged = useCallback((tag: string) => tournaments.filter((t) => t.tags.includes(tag)).map((t) => t.tournament_id),
                             [tournaments]);
  const tagState = useCallback((tag: string): TagState => {
    const ids = tagged(tag);
    const inside = ids.filter((id) => effective.includes(id)).length;
    return inside === 0 ? 'off' : inside === ids.length ? 'on' : 'partial';
  }, [tagged, effective]);
  const toggleTag = useCallback((tag: string) => {
    const ids = tagged(tag);
    if (tagState(tag) === 'on') {
      const rest = effective.filter((id) => !ids.includes(id));
      if (rest.length) setSelection(rest);
    } else {
      setSelection([...effective, ...ids]);
    }
  }, [tagged, tagState, effective, setSelection]);

  return {
    tournaments, selected, effective, isAll: selected.length === 0, filters,
    setSelection, toggle, only: (id) => setSelection([id]), selectAll: () => setSelection([]), toggleTag, tagState,
  };
}

/** Link builder for team pages that keeps the current tournament selection (?t=). */
export function useTeamPath(): (teamId: number) => string {
  const [searchParams] = useSearchParams();
  const t = searchParams.get('t');
  return useCallback((teamId: number) => `/kta-insight/team/${teamId}${t ? `?t=${t}` : ''}`, [t]);
}
