/***
 * Path: /kingskolossium/src/features/kta/components/hub/TournamentDetail.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: One tournament in the Tournament Hub (?view=tournaments&open=<id>): summary (totals,
 *   final standing podium, most picked classes, most played comps, the champion's comps), the standings of
 *   every phase with a table (rank, points, W-D-L-F-B, PVA, round-by-round history) and the bracket results
 *   round by round. Buttons add / remove it from the selection or show only its meta.
 ***/

import type { KtaBracketSide, KtaMetaComp, KtaStandingRow, KtaTeamRef } from '../../../../api/kta';
import { useKtaHubTournament } from '../../hooks/useKta';
import { useSelection } from '../../hooks/useSelection';
import { tagLabel, useKtaT, type KtaKey } from '../../i18n';
import { ClassIcon } from '../ClassIcon';
import { QueryState } from '../QueryState';
import { unit } from '../ReportTab';
import { ClassCell, Wdl, pct } from '../meta/MetaBits';
import { resultLabel } from '../meta/TopTeams';
import { TeamLink, formatDay } from './TournamentList';

const HISTORY_TONE: Record<string, string> = {
  W: 'var(--kta-win)', D: 'var(--kta-draw)', L: 'var(--kta-loss)', F: '#7a1f20', B: '#8a6aa3',
};

function History({ history }: { history: string | null }) {
  if (!history) return <span className="kta-muted">—</span>;
  return (
    <span className="kta-history">
      {history.split('').map((ch, i) => <span key={i} style={{ background: HISTORY_TONE[ch] ?? '#555' }}>{ch}</span>)}
    </span>
  );
}

function CompRows({ titleKey, titleVars, comps }: { titleKey: KtaKey; titleVars?: Record<string, string>; comps: KtaMetaComp[] }) {
  const t = useKtaT();
  if (comps.length === 0) return null;
  return (
    <div className="flex flex-col gap-2">
      <h5 className="kta-small kta-lilac uppercase font-bold">{t(titleKey, titleVars)}</h5>
      {comps.map((c) => (
        <div key={c.breed_ids.join('-')} className="flex items-center gap-2">
          {c.breed_ids.map((id) => <ClassIcon key={id} breedId={id} size={28} />)}
          <span className="kta-small kta-muted ml-1">{unit(t, 'game', c.games)}</span>
          <span className="ml-auto"><Wdl wins={c.wins} draws={c.draws} losses={c.losses} /></span>
        </div>
      ))}
    </div>
  );
}

function StandingTable({ rows }: { rows: KtaStandingRow[] }) {
  const t = useKtaT();
  const hasPva = rows.some((r) => r.pva != null);
  return (
    <div className="overflow-x-auto">
      <table className="kta-table">
        <thead>
          <tr>
            <th className="kta-num">{t('colRank')}</th>
            <th>{t('colTeam')}</th>
            <th className="kta-num">{t('colPoints')}</th>
            <th>{t('colWdlfb')}</th>
            {hasPva && <th className="kta-num">{t('colPva')}</th>}
            <th>{t('colHistory')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const team: KtaTeamRef = { team_id: r.team_id, latest_name: r.team_name, logo_url: r.logo_url };
            return (
              <tr key={r.team_id}>
                <td className="kta-num font-bold">{r.rank ?? '—'}</td>
                <td><TeamLink team={team} /></td>
                <td className="kta-num font-bold">{r.points ?? '—'}</td>
                <td className="whitespace-nowrap kta-small">
                  <Wdl wins={r.wins} draws={r.draws} losses={r.losses} />
                  <span className="kta-muted"> · {t('letterF')} {r.forfeits} · {t('letterB')} {r.byes}</span>
                </td>
                {hasPva && <td className="kta-num">{pct(r.pva, 2)}</td>}
                <td><History history={r.history} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function BracketSideRow({ side }: { side: KtaBracketSide }) {
  const tone = side.result === 'win' ? 'kta-bracket__side--win' : side.result ? 'kta-bracket__side--loss' : '';
  const team: KtaTeamRef | null = side.team_id !== null
    ? { team_id: side.team_id, latest_name: side.team_name, logo_url: side.logo_url } : null;
  return (
    <div className={`kta-bracket__side ${tone}`}>
      {team ? <TeamLink team={team} size={22} /> : <span className="kta-muted">{side.team_name}</span>}
      <span className="kta-bracket__score"
            style={{ background: side.result === 'win' ? 'var(--kta-win)' : side.result ? 'var(--kta-loss)' : 'transparent' }}>
        {side.score ?? ''}
      </span>
    </div>
  );
}

interface TournamentDetailProps {
  tournamentId: number;
  onBack:       () => void;
  onSeeMeta:    () => void;
}

export function TournamentDetail({ tournamentId, onBack, onSeeMeta }: TournamentDetailProps) {
  const t = useKtaT();
  const sel = useSelection();
  const { data, isLoading, isError } = useKtaHubTournament(tournamentId);

  return (
    <div className="flex flex-col gap-3">
      <button type="button" className="kta-small kta-lilac self-start underline" onClick={onBack}>{t('hubBack')}</button>
      {isLoading && <QueryState messageKey="loading" />}
      {(isError || (!isLoading && !data)) && <QueryState messageKey="errorLoad" />}

      {data && (() => {
        const tr = data.tournament;
        const sm = data.summary;
        const inSel = sel.effective.includes(tr.tournament_id);
        return (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-[240px]">
                <h3 className="kta-title" style={{ fontSize: 22 }}>{tr.title ?? tr.name}</h3>
                <div className="kta-small kta-muted flex flex-wrap gap-2 items-center">
                  <span>{formatDay(tr.start_date)} → {formatDay(tr.end_date)}</span>
                  {tr.server_label && <span>{tr.server_label}</span>}
                  {tr.tags.map((tag) => <span key={tag} className="kta-lilac">{tagLabel(t, tag)}</span>)}
                  {tr.status === 'live' && <span className="kta-live">{t('hubLive')}</span>}
                </div>
              </div>
              <button type="button" className={`kta-chip ${inSel ? '' : 'kta-chip--off'}`}
                      onClick={() => sel.toggle(tr.tournament_id)} aria-pressed={inSel}>
                {inSel ? t('hubRemoveSel') : t('hubAddSel')}
              </button>
              <button type="button" className="kta-chip" onClick={onSeeMeta}>{t('hubSeeMeta')}</button>
            </div>

            {/* summary */}
            <div className="kta-nav"><div className="kta-nav__band">
              <span className="kta-nav__tab kta-nav__tab--active">{t('hubSummary')}</span>
            </div></div>
            <p className="kta-small kta-muted">
              {[unit(t, 'team', sm.teams), unit(t, 'match', sm.matches), unit(t, 'game', sm.games),
                unit(t, 'draft', sm.drafts)].join(' · ')}
            </p>
            <div className="grid gap-3 lg:grid-cols-3 items-start">
              <div className="kta-panel p-4 flex flex-col gap-2">
                <h5 className="kta-small kta-lilac uppercase font-bold">{t('hubPodium')}</h5>
                {sm.podium.length === 0 && <span className="kta-muted">—</span>}
                {sm.podium.map((p) => {
                  const res = resultLabel(t, p);
                  const team: KtaTeamRef = { team_id: p.team_id, latest_name: p.team_name ?? p.latest_name, logo_url: p.logo_url };
                  return (
                    <div key={p.team_id} className="flex items-center gap-2">
                      <span className="font-bold w-5 text-right">{p.position}</span>
                      <span className="flex-1 min-w-0"><TeamLink team={team} /></span>
                      <span className={`kta-small whitespace-nowrap ${res.tone}`}>{res.text}</span>
                    </div>
                  );
                })}
              </div>
              <div className="kta-panel p-4 flex flex-col gap-2">
                <h5 className="kta-small kta-lilac uppercase font-bold">{t('hubTopClasses')}</h5>
                {sm.top_classes.map((c) => (
                  <div key={c.breed_id} className="flex items-center gap-2">
                    <span className="flex-1 min-w-0"><ClassCell breedId={c.breed_id} size={26} /></span>
                    <span className="kta-num font-bold">{pct(c.share)}</span>
                    <span className="kta-small kta-muted w-16 text-right">{pct(c.win_pct)}</span>
                  </div>
                ))}
              </div>
              <div className="kta-panel p-4 flex flex-col gap-4">
                <CompRows titleKey="topCompsTitle" comps={sm.top_comps} />
                {tr.champion && (
                  <CompRows titleKey="hubChampionComps" titleVars={{ team: tr.champion.latest_name }}
                            comps={sm.champion_comps} />
                )}
              </div>
            </div>

            {/* standings */}
            {data.standings.map((ph) => (
              <section key={ph.phase_id} className="flex flex-col gap-2">
                <div className="kta-nav"><div className="kta-nav__band">
                  <span className="kta-nav__tab kta-nav__tab--active">{t('hubStandings')} · {ph.name}</span>
                </div></div>
                <StandingTable rows={ph.rows} />
              </section>
            ))}

            {/* brackets */}
            {data.brackets.map((bp) => (
              <section key={bp.phase_id} className="flex flex-col gap-2">
                <div className="kta-nav"><div className="kta-nav__band">
                  <span className="kta-nav__tab kta-nav__tab--active">{bp.name}</span>
                </div></div>
                <div className="kta-bracket">
                  {bp.rounds.map((rd) => (
                    <div key={rd.round_id} className="kta-bracket__round">
                      <h5 className="kta-small kta-lilac uppercase font-bold text-center">{rd.round_label}</h5>
                      {rd.matches.map((m) => (
                        <div key={m.match_id} className="kta-bracket__match">
                          <BracketSideRow side={m.a} />
                          <BracketSideRow side={m.b} />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </>
        );
      })()}
    </div>
  );
}

export default TournamentDetail;
