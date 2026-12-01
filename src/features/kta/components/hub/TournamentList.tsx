/***
 * Path: /kingskolossium/src/features/kta/components/hub/TournamentList.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Tournament Hub list: every tournament, newest first, with a box to add it to or
 *   remove it from the selection (the selection drives Class & Meta, the Top 10 and team pages), its dates,
 *   tags, live status, teams, matches, champion and runner-up. "Open" shows its page (?open=<id>).
 ***/

import { Link } from 'react-router-dom';
import type { KtaTeamRef } from '../../../../api/kta';
import { useKtaHub } from '../../hooks/useKta';
import { useSelection, useTeamPath } from '../../hooks/useSelection';
import { tagLabel, useKtaT } from '../../i18n';
import { QueryState } from '../QueryState';

export function formatDay(iso: string | null): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export function TeamLink({ team, size = 26 }: { team: KtaTeamRef | null; size?: number }) {
  const teamPath = useTeamPath();
  if (!team) return <span className="kta-muted">—</span>;
  return (
    <Link to={teamPath(team.team_id)} className="flex items-center gap-2 kta-link min-w-0">
      {team.logo_url
        ? <img src={team.logo_url} alt="" style={{ width: size, height: size }} className="object-cover flex-shrink-0" />
        : <span style={{ width: size, height: size }} className="kta-match__logo--empty flex-shrink-0" />}
      <span className="truncate">{team.latest_name}</span>
    </Link>
  );
}

export function TournamentList({ onOpen }: { onOpen: (tournamentId: number) => void }) {
  const t = useKtaT();
  const sel = useSelection();
  const { data, isLoading, isError } = useKtaHub();

  if (isLoading) return <QueryState messageKey="loading" />;
  if (isError || !data) return <QueryState messageKey="errorLoad" />;

  return (
    <div className="flex flex-col gap-2">
      <p className="kta-small kta-muted">{t('hubIntro')}</p>
      <div className="overflow-x-auto">
        <table className="kta-table">
          <thead>
            <tr>
              <th title={t('hubInSelection')}>✓</th>
              <th>{t('colTournament')}</th>
              <th className="kta-num">{t('colTeams')}</th>
              <th className="kta-num">{t('h2hSeries')}</th>
              <th>{t('champion')}</th>
              <th>{t('runnerUp')}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data.map((tr) => (
              <tr key={tr.tournament_id}>
                <td>
                  <input type="checkbox" checked={sel.effective.includes(tr.tournament_id)}
                         onChange={() => sel.toggle(tr.tournament_id)} aria-label={t('hubInSelection')} />
                </td>
                <td>
                  <button type="button" className="text-left kta-link" onClick={() => onOpen(tr.tournament_id)}>
                    <span className="font-bold">{tr.title ?? tr.name}</span>
                  </button>
                  <div className="kta-small kta-muted flex flex-wrap gap-2 items-center">
                    <span>{formatDay(tr.start_date)} → {formatDay(tr.end_date)}</span>
                    {tr.tags.map((tag) => <span key={tag} className="kta-lilac">{tagLabel(t, tag)}</span>)}
                    {tr.status === 'live' && <span className="kta-live">{t('hubLive')}</span>}
                  </div>
                </td>
                <td className="kta-num">{tr.teams}</td>
                <td className="kta-num">{tr.matches}</td>
                <td>{tr.champion ? <span className="flex items-center gap-1">🏆 <TeamLink team={tr.champion} /></span> : <span className="kta-muted">—</span>}</td>
                <td><TeamLink team={tr.runner_up} /></td>
                <td>
                  <button type="button" className="kta-chip whitespace-nowrap" onClick={() => onOpen(tr.tournament_id)}>
                    {t('hubOpen')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TournamentList;
