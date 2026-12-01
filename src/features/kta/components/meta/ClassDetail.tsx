/***
 * Path: /kingskolossium/src/features/kta/components/meta/ClassDetail.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Report of one class (kept in the URL as ?class=<breed_id>) for the selected
 *   tournament or all of them: written findings (popularity, pick order, record, partners, matchups, teams,
 *   trend), its share per tournament, the classes drafted next to it and against it, its comps and the teams
 *   that play it most (each links to the team's scouting page).
 ***/

import { Link } from 'react-router-dom';
import { useTeamPath } from '../../hooks/useSelection';
import type { KtaClassPairRow, KtaFilters } from '../../../../api/kta';
import { useKtaClassDetail } from '../../hooks/useKta';
import { useBreedLookup } from '../../hooks/useBreedLookup';
import { useKtaT, type KtaKey } from '../../i18n';
import { ClassIcon } from '../ClassIcon';
import { QueryState } from '../QueryState';
import { FactList } from './FactList';
import { ClassCell, Wdl, pct } from './MetaBits';
import { MetaComps } from './MetaComps';

const PAIR_ROWS = 8;

function PairTable({ titleKey, rows }: { titleKey: KtaKey; rows: KtaClassPairRow[] }) {
  const t = useKtaT();
  if (rows.length === 0) return null;
  return (
    <div className="kta-panel p-4 flex-1 min-w-[280px] flex flex-col gap-2">
      <h4 className="kta-small kta-lilac uppercase font-bold">{t(titleKey)}</h4>
      <table className="kta-table">
        <thead>
          <tr>
            <th>{t('colClass')}</th>
            <th className="kta-num">{t('colGames')}</th>
            <th>{t('colRecord')}</th>
            <th className="kta-num">{t('colWinPct')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, PAIR_ROWS).map((r) => (
            <tr key={r.breed_id}>
              <td><ClassCell breedId={r.breed_id} size={26} /></td>
              <td className="kta-num">{r.games}</td>
              <td><Wdl wins={r.wins} draws={r.draws} losses={r.losses} /></td>
              <td className="kta-num">{pct(r.win_pct)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface ClassDetailProps {
  breedId: number;
  filters: KtaFilters;
  onClose: () => void;
}

export function ClassDetail({ breedId, filters, onClose }: ClassDetailProps) {
  const teamPath = useTeamPath();
  const t = useKtaT();
  const lookup = useBreedLookup();
  const { data, isLoading, isError } = useKtaClassDetail(breedId, filters);
  const name = lookup(breedId).name;

  return (
    <div className="kta-class-detail flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <ClassIcon breedId={breedId} size={56} />
        <h3 className="kta-title flex-1" style={{ fontSize: 22 }}>{t('classReportTitle', { class: name })}</h3>
        <button type="button" className="kta-chip" onClick={onClose}>{t('close')} ✕</button>
      </div>

      {isLoading && <QueryState messageKey="loading" />}
      {(isError || (!isLoading && !data)) && <QueryState messageKey="errorLoad" />}
      {data && !data.stats && <QueryState messageKey="classNever" />}

      {data?.stats && (
        <>
          <FactList prefix="c" facts={data.facts} />

          {data.by_tournament.length > 1 && (
            <div className="kta-panel p-4 flex flex-col gap-2">
              <h4 className="kta-small kta-lilac uppercase font-bold">{t('classByTournament')}</h4>
              <div className="overflow-x-auto">
                <table className="kta-table">
                  <thead>
                    <tr>
                      <th>{t('colTournament')}</th>
                      <th className="kta-num">{t('colShare')}</th>
                      <th className="kta-num">{t('colPresence')}</th>
                      <th className="kta-num">{t('colFirstPick')}</th>
                      <th>{t('colRecord')}</th>
                      <th className="kta-num">{t('colWinPct')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.by_tournament.map((r) => (
                      <tr key={r.tournament_id}>
                        <td>{r.title ?? r.name}</td>
                        <td className="kta-num font-bold">{pct(r.share)}</td>
                        <td className="kta-num">{pct(r.presence)}</td>
                        <td className="kta-num">{pct(r.first_pick_pct)}</td>
                        <td><Wdl wins={r.wins} draws={r.draws} losses={r.losses} /></td>
                        <td className="kta-num">{pct(r.win_pct)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <PairTable titleKey="classPartners" rows={data.partners} />
            <PairTable titleKey="classMatchups" rows={data.matchups} />
          </div>

          {data.comps.length > 0 && <MetaComps comps={data.comps} />}

          {data.top_teams.length > 0 && (
            <div className="kta-panel p-4 flex flex-col gap-2">
              <h4 className="kta-small kta-lilac uppercase font-bold">{t('classTopTeams')}</h4>
              <table className="kta-table">
                <thead>
                  <tr>
                    <th>{t('colTeam')}</th>
                    <th className="kta-num">{t('colGames')}</th>
                    <th>{t('colRecord')}</th>
                    <th className="kta-num">{t('colWinPct')}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.top_teams.map((tm) => (
                    <tr key={tm.team_id}>
                      <td>
                        <Link to={teamPath(tm.team_id)} className="flex items-center gap-2 kta-link">
                          {tm.logo_url
                            ? <img src={tm.logo_url} alt="" className="w-7 h-7 object-cover" />
                            : <span className="w-7 h-7 kta-match__logo--empty" />}
                          {tm.latest_name}
                        </Link>
                      </td>
                      <td className="kta-num">{tm.picks}</td>
                      <td><Wdl wins={tm.wins} draws={tm.draws} losses={tm.losses} /></td>
                      <td className="kta-num">{pct(tm.win_pct)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default ClassDetail;
