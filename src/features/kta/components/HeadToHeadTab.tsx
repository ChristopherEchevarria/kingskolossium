/***
 * Path: /kingskolossium/src/features/kta/components/HeadToHeadTab.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Head-to-head between the shown team and one opponent (kept in the URL as ?vs=).
 *   Without an opponent: a team search and the list of most-faced opponents with the record against each.
 *   With one: both teams side by side, the series record (forfeits labelled) and games won, what each
 *   side drafted in their meetings (classes and comps, W-D-L from that side's point of view) and every
 *   meeting as a KTA-style match card.
 ***/

import { Link } from 'react-router-dom';
import { useTeamPath } from '../hooks/useSelection';
import type { KtaClassUsage, KtaCompUsage, KtaFilters, KtaTeamRef } from '../../../api/kta';
import { useKtaHeadToHead, useKtaOpponents } from '../hooks/useKta';
import { useBreedLookup } from '../hooks/useBreedLookup';
import { useKtaT } from '../i18n';
import { ClassIcon } from './ClassIcon';
import { MatchCard } from './MatchCard';
import { QueryState } from './QueryState';
import { RecordLine } from './RecordLine';
import { TeamSearch } from './TeamSearch';

interface HeadToHeadTabProps {
  teamId:           number;
  teamName:         string;
  teamLogoUrl:      string | null;
  nameByTournament: Record<number, string>;
  filters:          KtaFilters;
  opponentId:       number | null;
  onOpponentChange: (opponentId: number | null) => void;
}

// ── small pieces ─────────────────────────────────────────────────────────────
function Wdl({ wins, draws, losses }: { wins: number; draws: number; losses: number }) {
  return (
    <span className="font-bold whitespace-nowrap">
      <span className="kta-win">{wins}</span>
      <span className="kta-draw"> - {draws} - </span>
      <span className="kta-loss">{losses}</span>
    </span>
  );
}

function TeamBadge({ team, align }: { team: KtaTeamRef; align: 'left' | 'right' }) {
  return (
    <div className={`flex items-center gap-3 min-w-0 ${align === 'right' ? 'flex-row-reverse text-right' : ''}`}>
      {team.logo_url
        ? <img src={team.logo_url} alt="" className="w-[72px] h-[72px] object-cover flex-shrink-0" />
        : <span className="w-[72px] h-[72px] kta-match__logo--empty flex-shrink-0" />}
      <span className="kta-title truncate" style={{ fontSize: 20 }}>{team.latest_name}</span>
    </div>
  );
}

function SideUsage({ title, classes, comps }: { title: string; classes: KtaClassUsage[]; comps: KtaCompUsage[] }) {
  const t = useKtaT();
  const lookup = useBreedLookup();
  return (
    <div className="flex-1 min-w-[260px] kta-panel p-3 flex flex-col gap-3">
      <h4 className="kta-small kta-lilac uppercase font-bold">{title}</h4>
      <table className="kta-table" style={{ borderSpacing: '0 4px' }}>
        <thead>
          <tr>
            <th>{t('colClass')}</th>
            <th className="kta-num">{t('colPicks')}</th>
            <th>{t('colRecord')}</th>
          </tr>
        </thead>
        <tbody>
          {classes.map((c) => (
            <tr key={c.breed_id}>
              <td>
                <span className="flex items-center gap-2">
                  <ClassIcon breedId={c.breed_id} size={30} />
                  <span className="truncate">{lookup(c.breed_id).name}</span>
                </span>
              </td>
              <td className="kta-num font-bold" title={`${t('pick1')}: ${c.pick_1} · ${t('pick2')}: ${c.pick_2} · ${t('pick3')}: ${c.pick_3}`}>
                {c.picks}
              </td>
              <td><Wdl wins={c.wins} draws={c.draws} losses={c.losses} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      {comps.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className="kta-small kta-muted uppercase">{t('tabComps')}</span>
          {comps.slice(0, 5).map((comp) => (
            <div key={comp.breed_ids.join('-')} className="flex items-center gap-2 justify-between">
              <span className="flex gap-1">
                {comp.breed_ids.map((id) => <ClassIcon key={id} breedId={id} size={28} />)}
              </span>
              <span className="kta-small kta-muted">{comp.games}×</span>
              <Wdl wins={comp.wins} draws={comp.draws} losses={comp.losses} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── opponent picker ──────────────────────────────────────────────────────────
function OpponentPicker({ teamId, filters, onPick }: { teamId: number; filters: KtaFilters; onPick: (id: number) => void }) {
  const t = useKtaT();
  const { data, isLoading, isError } = useKtaOpponents(teamId, filters);

  return (
    <div className="flex flex-col gap-3">
      <p className="kta-small kta-muted">{t('h2hChoose')}</p>
      <div className="flex"><TeamSearch onSelect={(id) => { if (id !== teamId) onPick(id); }} /></div>
      <h4 className="kta-small kta-lilac uppercase font-bold mt-2">{t('h2hMostFaced')}</h4>
      {isLoading && <QueryState messageKey="loading" />}
      {isError && <QueryState messageKey="errorLoad" />}
      {data && data.length === 0 && <QueryState messageKey="noData" />}
      {data && data.length > 0 && (
        <div className="overflow-x-auto">
          <table className="kta-table">
            <thead>
              <tr>
                <th>{t('colOpponent')}</th>
                <th className="kta-num">{t('colMeetings')}</th>
                <th>{t('colRecord')}</th>
              </tr>
            </thead>
            <tbody>
              {data.slice(0, 25).map((o) => (
                <tr key={o.team_id} className="cursor-pointer hover:brightness-125" onClick={() => onPick(o.team_id)}>
                  <td>
                    <span className="flex items-center gap-3">
                      {o.logo_url
                        ? <img src={o.logo_url} alt="" className="w-8 h-8 object-cover" loading="lazy" />
                        : <span className="w-8 h-8 kta-match__logo--empty" />}
                      <span className="font-bold">{o.latest_name}</span>
                    </span>
                  </td>
                  <td className="kta-num font-bold">{o.meetings}</td>
                  <td><RecordLine record={o.record} compact /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── tab ──────────────────────────────────────────────────────────────────────
export function HeadToHeadTab({
  teamId, teamName, teamLogoUrl, nameByTournament, filters, opponentId, onOpponentChange,
}: HeadToHeadTabProps) {
  const teamPath = useTeamPath();
  const t = useKtaT();
  const { data, isLoading, isError } = useKtaHeadToHead(teamId, opponentId, filters);

  if (opponentId === null || opponentId === teamId) {
    return <OpponentPicker teamId={teamId} filters={filters} onPick={onOpponentChange} />;
  }
  if (isLoading) return <QueryState messageKey="loading" />;
  if (isError || !data) return <QueryState messageKey="errorLoad" />;

  const team = { ...data.team, latest_name: teamName, logo_url: teamLogoUrl ?? data.team.logo_url };

  return (
    <div className="flex flex-col gap-4">
      {/* both teams and the record between them */}
      <div className="kta-panel p-4 flex flex-wrap items-center justify-between gap-4">
        <TeamBadge team={team} align="left" />
        <div className="flex flex-col items-center gap-1">
          <span className="kta-small kta-muted uppercase">{t('h2hSeries')}</span>
          <RecordLine record={data.record} />
          <span className="kta-small kta-muted uppercase mt-1">{t('h2hGames')}</span>
          <Wdl wins={data.games.wins} draws={data.games.draws} losses={data.games.losses} />
        </div>
        <TeamBadge team={data.opponent} align="right" />
      </div>

      <div className="flex justify-between kta-small">
        <button type="button" className="kta-chip" onClick={() => onOpponentChange(null)}>{t('h2hChange')}</button>
        <Link className="kta-chip" to={teamPath(data.opponent.team_id)}>{t('h2hViewTeam')}</Link>
      </div>

      {data.total === 0 && <QueryState messageKey="h2hNoMeetings" />}

      {data.total > 0 && (
        <>
          <div className="flex flex-wrap gap-4">
            <SideUsage title={t('h2hDrafted', { team: team.latest_name })}
                       classes={data.team_classes} comps={data.team_comps} />
            <SideUsage title={t('h2hDrafted', { team: data.opponent.latest_name })}
                       classes={data.opponent_classes} comps={data.opponent_comps} />
          </div>

          <div>
            {data.matches.map((m) => (
              <MatchCard
                key={m.match_id}
                match={m}
                teamName={nameByTournament[m.tournament_id] ?? teamName}
                teamLogoUrl={teamLogoUrl}
                showTournament
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default HeadToHeadTab;
