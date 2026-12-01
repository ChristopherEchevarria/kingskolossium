/***
 * Path: /kingskolossium/src/features/kta/components/meta/FactList.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Writes the structured facts of the meta report (kind -> m_<kind>) and of a class
 *   report (kind -> c_<kind>) as sentences in the site language, grouped by section, with the class heads they
 *   mention and, for results, the number of games behind them. Same idea as the team ReportTab.
 ***/

import type { KtaReportFact } from '../../../../api/kta';
import { useBreedLookup } from '../../hooks/useBreedLookup';
import { isKtaKey, useKtaT, type KtaKey, type KtaT } from '../../i18n';
import { ClassIcon } from '../ClassIcon';
import { unit } from '../ReportTab';

const SECTION_LABEL: Record<string, KtaKey> = {
  meta:     'sec_meta',
  classes:  'sec_classes',
  comps:    'sec_comps',
  identity: 'sec_identity',
  partners: 'sec_partners',
  matchups: 'sec_matchups',
  teams:    'sec_teams',
  trend:    'sec_trend',
};
// facts whose `sample` (games) is worth showing next to the sentence
const SHOW_SAMPLE = new Set(['best_class', 'worst_class', 'best_comp', 'best_partner', 'tough_matchup', 'easy_matchup']);

function sentence(prefix: 'm' | 'c', f: KtaReportFact, t: KtaT, name: (id: number) => string): string | null {
  const key = `${prefix}_${f.kind}`;
  if (!isKtaKey(key)) return null;               // a newer API kind the page does not know yet
  const v = f.values;
  const vars: Record<string, string | number> = {
    ...v,
    class: f.breed_ids.length ? name(f.breed_ids[0]) : '',
    comp:  f.breed_ids.map(name).join(' / '),
  };
  if (f.kind === 'scope') {
    vars.games = unit(t, 'game', v.games);
    vars.tournaments = unit(t, 'tournament', v.tournaments);
    vars.teams = unit(t, 'team', v.teams);
    vars.classes = unit(t, 'class', v.classes);
  }
  if (f.kind === 'comp_variety') {
    vars.comps = unit(t, 'comp', v.comps);
    vars.drafts = unit(t, 'draft', v.drafts);
  }
  if (f.kind === 'most_played_comp' || f.kind === 'main_team') vars.games = unit(t, 'game', v.games);
  if (f.kind === 'team_spread') vars.teams = unit(t, 'team', v.teams);
  if (f.kind === 'opener') vars.first = v.of_its_drafts;
  return t(key, vars);
}

interface FactListProps {
  prefix: 'm' | 'c';
  facts:  KtaReportFact[];
}

export function FactList({ prefix, facts }: FactListProps) {
  const t = useKtaT();
  const lookup = useBreedLookup();
  const sections = [...new Set(facts.map((f) => f.section))];

  return (
    <div className="flex flex-col gap-3">
      {sections.map((section) => (
        <section key={section} className="kta-panel kta-report__section">
          <h4 className="kta-small kta-lilac uppercase font-bold mb-2">
            {SECTION_LABEL[section] ? t(SECTION_LABEL[section]) : section}
          </h4>
          <ul className="flex flex-col gap-2">
            {facts.filter((f) => f.section === section).map((f, i) => {
              const text = sentence(prefix, f, t, (id) => lookup(id).name);
              if (!text) return null;
              // the class report is about one class: no need to repeat its head on every line
              const icons = prefix === 'c' && ['identity', 'trend'].includes(f.section) ? [] : f.breed_ids;
              return (
                <li key={`${f.kind}-${i}`} className="kta-fact">
                  {icons.length > 0 && (
                    <span className="kta-fact__icons">
                      {icons.map((id) => <ClassIcon key={id} breedId={id} size={30} />)}
                    </span>
                  )}
                  <span className="kta-fact__text">{text}</span>
                  {SHOW_SAMPLE.has(f.kind) && (
                    <span className="kta-fact__sample kta-small kta-muted">{unit(t, 'game', f.sample)}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default FactList;
