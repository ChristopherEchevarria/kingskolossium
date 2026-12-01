/***
 * Path: /kingskolossium/src/features/kta/components/OverviewTab.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: One row per tournament of the team: name used, Swiss / league rank out of the
 *   field, PVA, furthest bracket round, labelled record and roster.
 * Updated: 01Dec2026 - champion / runner-up from the API's is_final (Grand finale aware).
 ***/

import type { KtaBracketResult, KtaTeamTournament } from '../../../api/kta';
import { tagLabel, useKtaT, type KtaT } from '../i18n';
import { RecordLine } from './RecordLine';
import { QueryState } from './QueryState';

function finalPhaseLabel(t: KtaT, bracket: KtaBracketResult | null): { text: string; tone: string } {
  if (!bracket || !bracket.round_label) return { text: '—', tone: 'kta-muted' };
  const round = bracket.round_label;
  // is_final comes from the API: the bracket's last round when it is a single match (a Grand finale after
  // the Final is the deciding match; a qualifier bracket that stops at the quarter finals has none)
  if (bracket.is_final && bracket.result === 'win') return { text: `🏆 ${t('champion')}`, tone: 'kta-win' };
  if (bracket.is_final)                             return { text: t('runnerUp'), tone: 'kta-lilac' };
  if (bracket.result === 'win')             return { text: t('wonRound', { round }), tone: 'kta-win' };
  return { text: t('outIn', { round }), tone: 'kta-loss' };
}

function formatDate(iso: string | null): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

interface OverviewTabProps {
  tournaments: KtaTeamTournament[];
}

export function OverviewTab({ tournaments }: OverviewTabProps) {
  const t = useKtaT();
  if (tournaments.length === 0) return <QueryState messageKey="noData" />;

  return (
    <div className="overflow-x-auto">
      <table className="kta-table">
        <thead>
          <tr>
            <th>{t('colTournament')}</th>
            <th>{t('colTeamName')}</th>
            <th className="kta-num">{t('colRank')}</th>
            <th className="kta-num">{t('colPva')}</th>
            <th>{t('colFinalPhase')}</th>
            <th>{t('colRecord')}</th>
            <th>{t('colRoster')}</th>
          </tr>
        </thead>
        <tbody>
          {tournaments.map((tt) => {
            const main = tt.standings[0];
            const final = finalPhaseLabel(t, tt.bracket);
            return (
              <tr key={tt.tournament_id}>
                <td>
                  <div className="font-bold">{tt.title ?? tt.name}</div>
                  <div className="kta-small kta-muted">
                    {formatDate(tt.start_date)} → {formatDate(tt.end_date)}
                    {tt.tags.map((tag) => <span key={tag} className="ml-2 kta-lilac">{tagLabel(t, tag)}</span>)}
                  </div>
                </td>
                <td>{tt.team_name}</td>
                <td className="kta-num">
                  {main?.rank != null ? t('rankOf', { rank: main.rank, size: main.field_size }) : '—'}
                </td>
                <td className="kta-num">{main?.pva != null ? `${main.pva.toFixed(2)}%` : '—'}</td>
                <td className={`whitespace-nowrap ${final.tone}`}>
                  {final.text}
                  {tt.bracket?.score_for != null && tt.bracket.round_label && (
                    <span className="kta-small kta-muted"> ({tt.bracket.score_for}-{tt.bracket.score_against})</span>
                  )}
                </td>
                <td><RecordLine record={tt.record} compact /></td>
                <td className="kta-small">
                  {tt.roster.map((p) => (
                    <span key={p.character_name} className="block" title={p.account_tag ?? undefined}>
                      {p.character_name}
                    </span>
                  ))}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default OverviewTab;
