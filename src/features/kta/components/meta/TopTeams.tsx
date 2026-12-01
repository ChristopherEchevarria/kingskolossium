/***
 * Path: /kingskolossium/src/features/kta/components/meta/TopTeams.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Top 10 teams under the meta. One tournament selected: its final standing (bracket
 *   result first - champion, runner-up, round reached - then Swiss / league rank; a live tournament still in
 *   its Swiss phase shows the current ranks). All tournaments: pooled Swiss PVA for teams with at least N
 *   Swiss tournaments. Each row shows the labelled record and the team's most picked classes, and opens the
 *   team's scouting page.
 ***/

import { Link } from 'react-router-dom';
import { useTeamPath } from '../../hooks/useSelection';
import type { KtaFilters, KtaTopTeam } from '../../../../api/kta';
import { useKtaTopTeams } from '../../hooks/useKta';
import { useKtaT, type KtaT } from '../../i18n';
import { ClassIcon } from '../ClassIcon';
import { QueryState } from '../QueryState';
import { RecordLine } from '../RecordLine';
import { pct } from './MetaBits';

export function resultLabel(t: KtaT, team: KtaTopTeam): { text: string; tone: string } {
  const round = team.round_label ?? '';
  switch (team.label) {
    case 'champion':      return { text: `🏆 ${t('champion')}`, tone: 'kta-win' };
    case 'runner_up':     return { text: t('runnerUp'), tone: 'kta-lilac' };
    case 'bracket_won':   return { text: t('wonRound', { round }), tone: 'kta-win' };
    case 'bracket_alive': return { text: t('stillIn', { round }), tone: 'kta-lilac' };
    case 'bracket_out':   return { text: t('outIn', { round }), tone: 'kta-loss' };
    case 'standing':
      return { text: team.rank != null ? t('swissRank', { rank: team.rank, size: team.field_size ?? '?' }) : '—',
               tone: 'kta-muted' };
    default:              return { text: '', tone: '' };
  }
}

export function TopTeams({ filters }: { filters: KtaFilters }) {
  const teamPath = useTeamPath();
  const t = useKtaT();
  const { data, isLoading, isError } = useKtaTopTeams(filters);

  if (isLoading) return <QueryState messageKey="loading" />;
  if (isError || !data) return <QueryState messageKey="errorLoad" />;
  if (data.teams.length === 0) return <QueryState messageKey="noData" />;
  const pvaMode = data.mode === 'pva';

  return (
    <div className="flex flex-col gap-2">
      <p className="kta-small kta-muted">
        {pvaMode ? t('topTeamsPva', { n: data.min_tournaments }) : t('topTeamsPlacement')}
      </p>
      <div className="overflow-x-auto">
        <table className="kta-table">
          <thead>
            <tr>
              <th className="kta-num">{t('colPos')}</th>
              <th>{t('colTeam')}</th>
              {!pvaMode && <th>{t('colResult')}</th>}
              <th className="kta-num">{t('colPva')}</th>
              {pvaMode && <th className="kta-num">{t('colTournaments')}</th>}
              {pvaMode && <th className="kta-num">{t('colTitles')}</th>}
              <th>{t('colRecord')}</th>
              <th>{t('colMainClasses')}</th>
            </tr>
          </thead>
          <tbody>
            {data.teams.map((tm) => {
              const res = resultLabel(t, tm);
              return (
                <tr key={tm.team_id}>
                  <td className="kta-num font-bold">{tm.position}</td>
                  <td>
                    <Link to={teamPath(tm.team_id)}
                          className="flex items-center gap-2 kta-link">
                      {tm.logo_url
                        ? <img src={tm.logo_url} alt="" className="w-8 h-8 object-cover flex-shrink-0" />
                        : <span className="w-8 h-8 kta-match__logo--empty flex-shrink-0" />}
                      <span className="font-bold truncate">{tm.team_name ?? tm.latest_name}</span>
                    </Link>
                  </td>
                  {!pvaMode && <td className={`whitespace-nowrap ${res.tone}`}>{res.text}</td>}
                  <td className="kta-num">{pct(tm.pva, 2)}</td>
                  {pvaMode && <td className="kta-num">{tm.tournaments}</td>}
                  {pvaMode && <td className="kta-num">{tm.titles ? `🏆 ${tm.titles}` : '—'}</td>}
                  <td><RecordLine record={tm.record} compact /></td>
                  <td>
                    <span className="flex gap-1">
                      {tm.breed_ids.map((id) => <ClassIcon key={id} breedId={id} size={28} />)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TopTeams;
