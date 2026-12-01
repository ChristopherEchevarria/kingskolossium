/***
 * Path: /kingskolossium/src/features/kta/components/CompsTab.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: The exact 3-class comps the team played (pick order ignored, so the same three
 *   classes drafted in another order count as one comp) with games, W-D-L and win %.
 ***/

import type { KtaFilters } from '../../../api/kta';
import { useKtaTeamComps } from '../hooks/useKta';
import { useBreedLookup } from '../hooks/useBreedLookup';
import { useKtaT } from '../i18n';
import { ClassIcon } from './ClassIcon';
import { QueryState } from './QueryState';

interface CompsTabProps {
  teamId:  number;
  filters: KtaFilters;
}

export function CompsTab({ teamId, filters }: CompsTabProps) {
  const t = useKtaT();
  const lookup = useBreedLookup();
  const { data, isLoading, isError } = useKtaTeamComps(teamId, filters);

  if (isLoading) return <QueryState messageKey="loading" />;
  if (isError || !data) return <QueryState messageKey="errorLoad" />;
  if (data.length === 0) return <QueryState messageKey="noData" />;

  return (
    <div className="overflow-x-auto">
      <table className="kta-table">
        <thead>
          <tr>
            <th>{t('colComp')}</th>
            <th className="kta-num">{t('colGames')}</th>
            <th>{t('colRecord')}</th>
            <th className="kta-num">{t('colWinPct')}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((comp) => (
            <tr key={comp.breed_ids.join('-')}>
              <td>
                <span className="flex items-center gap-2" title={comp.breed_ids.map((id) => lookup(id).name).join(' · ')}>
                  {comp.breed_ids.map((id) => <ClassIcon key={id} breedId={id} size={36} />)}
                  <span className="kta-small kta-muted ml-2 hidden sm:inline">
                    {comp.breed_ids.map((id) => lookup(id).name).join(' · ')}
                  </span>
                </span>
              </td>
              <td className="kta-num font-bold">{comp.games}</td>
              <td className="font-bold whitespace-nowrap">
                <span className="kta-win">{comp.wins}</span>
                <span className="kta-draw"> - {comp.draws} - </span>
                <span className="kta-loss">{comp.losses}</span>
              </td>
              <td className="kta-num">{comp.win_pct != null ? `${comp.win_pct.toFixed(1)}%` : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CompsTab;
