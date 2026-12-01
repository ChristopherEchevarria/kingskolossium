/***
 * Path: /kingskolossium/src/features/kta/components/ClassesTab.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: The team's class usage: how many games each class was drafted, in which pick
 *   slot (1st / 2nd / 3rd bar), and its W-D-L and win %. W-D-L only counts completed games; forfeits that
 *   happened after the draft still count as picks.
 ***/

import type { KtaFilters } from '../../../api/kta';
import { useKtaTeamClasses } from '../hooks/useKta';
import { useBreedLookup } from '../hooks/useBreedLookup';
import { useKtaT } from '../i18n';
import { ClassIcon } from './ClassIcon';
import { QueryState } from './QueryState';

interface ClassesTabProps {
  teamId:  number;
  filters: KtaFilters;
}

export function ClassesTab({ teamId, filters }: ClassesTabProps) {
  const t = useKtaT();
  const lookup = useBreedLookup();
  const { data, isLoading, isError } = useKtaTeamClasses(teamId, filters);

  if (isLoading) return <QueryState messageKey="loading" />;
  if (isError || !data) return <QueryState messageKey="errorLoad" />;
  if (data.classes.length === 0) return <QueryState messageKey="noData" />;

  return (
    <div className="flex flex-col gap-2">
      <div className="kta-small kta-muted flex flex-wrap gap-x-4">
        <span>{t('gamesDrafted', { n: data.games_drafted })}</span>
        <span>{t('gamesCounted', { n: data.games_counted })}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="kta-table">
          <thead>
            <tr>
              <th>{t('colClass')}</th>
              <th className="kta-num">{t('colPicks')}</th>
              <th>
                {t('colPickOrder')}
                <span className="ml-2 normal-case font-normal">
                  <span className="kta-legend-dot" style={{ background: '#dda7ff' }} />{t('pick1')}
                  <span className="kta-legend-dot ml-2" style={{ background: '#a66fd1' }} />{t('pick2')}
                  <span className="kta-legend-dot ml-2" style={{ background: '#6b3f8f' }} />{t('pick3')}
                </span>
              </th>
              <th>{t('colRecord')}</th>
              <th className="kta-num">{t('colWinPct')}</th>
            </tr>
          </thead>
          <tbody>
            {data.classes.map((c) => (
              <tr key={c.breed_id}>
                <td>
                  <span className="flex items-center gap-3">
                    <ClassIcon breedId={c.breed_id} size={36} />
                    <span className="font-bold">{lookup(c.breed_id).name}</span>
                  </span>
                </td>
                <td className="kta-num font-bold">{c.picks}</td>
                <td>
                  <div
                    className="kta-pickbar"
                    title={`${t('pick1')}: ${c.pick_1} · ${t('pick2')}: ${c.pick_2} · ${t('pick3')}: ${c.pick_3}`}
                  >
                    <span style={{ width: `${(100 * c.pick_1) / c.picks}%` }} />
                    <span style={{ width: `${(100 * c.pick_2) / c.picks}%` }} />
                    <span style={{ width: `${(100 * c.pick_3) / c.picks}%` }} />
                  </div>
                  <div className="kta-small kta-muted mt-1">{c.pick_1} · {c.pick_2} · {c.pick_3}</div>
                </td>
                <td className="font-bold whitespace-nowrap">
                  <span className="kta-win">{c.wins}</span>
                  <span className="kta-draw"> - {c.draws} - </span>
                  <span className="kta-loss">{c.losses}</span>
                </td>
                <td className="kta-num">{c.win_pct != null ? `${c.win_pct.toFixed(1)}%` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ClassesTab;
