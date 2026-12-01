/***
 * Path: /kingskolossium/src/features/kta/components/ReportTab.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Scouting report tab. The API (/api/kta/teams/{id}/report, rules in the_13th
 *   src/api/routers/kta_report.py) sends structured facts; this tab writes each one as a sentence in the site
 *   language, with the class heads it talks about, grouped by section (profile, draft habits, what works,
 *   matchups, lately). Facts only appear when enough games back them; the number of games is shown beside each.
 ***/

import type { KtaFilters, KtaReportFact, KtaReportSection } from '../../../api/kta';
import { useKtaTeamReport } from '../hooks/useKta';
import { useBreedLookup } from '../hooks/useBreedLookup';
import { useKtaT, type KtaKey, type KtaT } from '../i18n';
import { ClassIcon } from './ClassIcon';
import { QueryState } from './QueryState';

const SECTIONS: KtaReportSection[] = ['identity', 'draft', 'results', 'matchups', 'trend'];
const SECTION_LABEL: Record<KtaReportSection, KtaKey> = {
  identity: 'sec_identity',
  draft:    'sec_draft',
  results:  'sec_results',
  matchups: 'sec_matchups',
  trend:    'sec_trend',
};
// facts whose `sample` is a number of games worth showing
const SHOW_SAMPLE = new Set(['first_pick', 'core_class', 'signature_comp', 'best_comp', 'worst_comp', 'best_class',
  'worst_class', 'tough_matchup', 'favorable_matchup', 'new_classes']);

export type Unit = 'tournament' | 'match' | 'game' | 'comp' | 'class' | 'team' | 'draft';

/** "1 tournament" / "5 tournaments" in the site language (also used by the Class & Meta reports). */
export function unit(t: KtaT, name: Unit, n: number | string): string {
  const count = Number(n);
  return t(`u_${name}_${count === 1 ? 'one' : 'many'}` as KtaKey, { n: count });
}

/** The sentence(s) for one fact. Unknown kinds (a newer API) are skipped. */
function sentences(f: KtaReportFact, t: KtaT, className: (id: number) => string): string[] {
  const v = f.values;
  const wdl = { wins: v.wins, draws: v.draws, losses: v.losses, win_pct: v.win_pct, team_win_pct: v.team_win_pct };
  const cls = f.breed_ids.length ? className(f.breed_ids[0]) : '';
  const comp = f.breed_ids.map(className).join(' / ');
  const classes = f.breed_ids.map(className).join(', ');

  switch (f.kind) {
    case 'record':
      return [t('r_record', { ...wdl, matches: unit(t, 'match', v.matches), tournaments: unit(t, 'tournament', v.tournaments) })];
    case 'titles': {
      const out: string[] = [];
      const titles = Number(v.titles);
      if (titles === 1) out.push(t('r_title_one', { tournament: v.last_title }));
      if (titles > 1) out.push(t('r_title_many', { n: titles, tournament: v.last_title }));
      if (Number(v.finals) > 0) {
        out.push(t(titles > 0 ? 'r_runner_up_also' : 'r_runner_up', { finals: unit(t, 'tournament', v.finals) }));
      }
      return out;
    }
    case 'best_rank':
      return [t('r_best_rank', { rank: v.rank, size: v.size, tournament: v.tournament })];
    case 'form':
      return [t('r_form', { matches: unit(t, 'match', String(v.results).length) })];
    case 'first_pick':
      return [t('r_first_pick', { class: cls, rate: v.rate })];
    case 'core_class':
      return [t('r_core_class', { class: cls, rate: v.rate })];
    case 'variety': {
      const key = `r_variety_${v.level}` as KtaKey;
      return [t(key, { comps: unit(t, 'comp', v.comps), games: unit(t, 'game', v.games), classes: unit(t, 'class', v.classes) })];
    }
    case 'signature_comp':
      return [t('r_signature_comp', { ...wdl, comp, share: v.share })];
    case 'best_comp':
      return [t('r_best_comp', { ...wdl, comp })];
    case 'worst_comp':
      return [t('r_worst_comp', { ...wdl, comp })];
    case 'best_class':
      return [t('r_best_class', { ...wdl, class: cls })];
    case 'worst_class':
      return [t('r_worst_class', { ...wdl, class: cls })];
    case 'tough_matchup':
      return [t('r_tough_matchup', { ...wdl, class: cls })];
    case 'favorable_matchup':
      return [t('r_favorable_matchup', { ...wdl, class: cls })];
    case 'new_classes':
      return [t('r_new_classes', { tournament: v.tournament, classes })];
    case 'dropped_classes':
      return [t('r_dropped_classes', { tournament: v.tournament, classes })];
    case 'roster_change': {
      const out: string[] = [];
      if (v.joined) out.push(t('r_roster_joined', { tournament: v.tournament, names: v.joined }));
      if (v.left)   out.push(t('r_roster_left', { previous: v.previous, names: v.left }));
      return out;
    }
    case 'roster_stable':
      return Number(v.tournaments) > 1 ? [t('r_roster_stable', { tournaments: unit(t, 'tournament', v.tournaments) })] : [];
    default:
      return [];
  }
}

/** Recent form as KTA-coloured letters, newest first. */
function FormChips({ results }: { results: string }) {
  const t = useKtaT();
  const style: Record<string, { key: KtaKey; tone: string }> = {
    W: { key: 'w', tone: 'var(--kta-win)' },
    D: { key: 'd', tone: 'var(--kta-draw)' },
    L: { key: 'l', tone: 'var(--kta-loss)' },
  };
  return (
    <span className="inline-flex gap-1 ml-2 align-middle">
      {results.split('').map((r, i) => (
        <span key={i} className="kta-form-chip" style={{ background: style[r]?.tone }}>{t(style[r]?.key ?? 'd')}</span>
      ))}
    </span>
  );
}

function FactRow({ fact }: { fact: KtaReportFact }) {
  const t = useKtaT();
  const lookup = useBreedLookup();
  const lines = sentences(fact, t, (id) => lookup(id).name);
  if (lines.length === 0) return null;
  return (
    <li className="kta-fact">
      {fact.breed_ids.length > 0 && (
        <span className="kta-fact__icons">
          {fact.breed_ids.map((id) => <ClassIcon key={id} breedId={id} size={34} />)}
        </span>
      )}
      <span className="kta-fact__text">
        {lines.map((line, i) => (
          <span key={i} className="block">
            {line}
            {fact.kind === 'form' && <FormChips results={String(fact.values.results)} />}
          </span>
        ))}
      </span>
      {SHOW_SAMPLE.has(fact.kind) && (
        <span className="kta-fact__sample kta-small kta-muted">{unit(t, 'game', fact.sample)}</span>
      )}
    </li>
  );
}

interface ReportTabProps {
  teamId:  number;
  filters: KtaFilters;
}

export function ReportTab({ teamId, filters }: ReportTabProps) {
  const t = useKtaT();
  const { data, isLoading, isError } = useKtaTeamReport(teamId, filters);

  if (isLoading) return <QueryState messageKey="loading" />;
  if (isError || !data) return <QueryState messageKey="errorLoad" />;
  if (data.facts.length === 0) return <QueryState messageKey="reportNoFacts" />;

  return (
    <div className="flex flex-col gap-3">
      <p className="kta-small kta-muted">
        {t('reportIntro', { drafted: unit(t, 'game', data.games_drafted), counted: data.games_counted })}
      </p>

      {SECTIONS.map((section) => {
        const facts = data.facts.filter((f) => f.section === section);
        if (facts.length === 0) return null;
        return (
          <section key={section} className="kta-panel kta-report__section">
            <h4 className="kta-small kta-lilac uppercase font-bold mb-2">{t(SECTION_LABEL[section])}</h4>
            <ul className="flex flex-col gap-2">
              {facts.map((f, i) => <FactRow key={`${f.kind}-${i}`} fact={f} />)}
            </ul>
          </section>
        );
      })}

      <p className="kta-small kta-muted">{t('reportThresholds')}</p>
    </div>
  );
}

export default ReportTab;
