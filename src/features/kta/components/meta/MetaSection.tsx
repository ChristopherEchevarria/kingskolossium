/***
 * Path: /kingskolossium/src/features/kta/components/meta/MetaSection.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Class & Meta section, the landing view of KTA Insight (no team selected). Follows
 *   the tournament picker and the event filters: share-of-picks pie next to the written meta report, the
 *   selected class's report (?class=), every class, the most played comps and, for all tournaments, the pick
 *   share of every class per tournament. Counting rules: the_13th src/api/routers/kta_meta.py.
 ***/

import type { KtaFilters } from '../../../../api/kta';
import { useKtaMeta } from '../../hooks/useKta';
import { useKtaT } from '../../i18n';
import { QueryState } from '../QueryState';
import { unit } from '../ReportTab';
import { ClassDetail } from './ClassDetail';
import { ClassPie } from './ClassPie';
import { ClassTable } from './ClassTable';
import { FactList } from './FactList';
import { MetaComps } from './MetaComps';
import { TrendTable } from './TrendTable';

interface MetaSectionProps {
  filters:       KtaFilters;
  selectedClass: number | null;
  onSelectClass: (breedId: number | null) => void;
}

export function MetaSection({ filters, selectedClass, onSelectClass }: MetaSectionProps) {
  const t = useKtaT();
  const { data, isLoading, isError } = useKtaMeta(filters);
  const select = (breedId: number) => onSelectClass(breedId === selectedClass ? null : breedId);

  return (
    <section className="flex flex-col gap-3">
      <div className="kta-nav">
        <div className="kta-nav__band">
          <span className="kta-nav__tab kta-nav__tab--active">{t('metaTitle')}</span>
        </div>
      </div>

      {isLoading && <QueryState messageKey="loading" />}
      {(isError || (!isLoading && !data)) && <QueryState messageKey="errorLoad" />}
      {data && data.drafts === 0 && <QueryState messageKey="noData" />}

      {data && data.drafts > 0 && (
        <>
          <p className="kta-small kta-muted">
            {t('metaSummary', {
              games: unit(t, 'game', data.games), drafts: unit(t, 'draft', data.drafts),
              tournaments: unit(t, 'tournament', data.tournaments),
            })}
            {' '}{t('classHint')}
          </p>

          <div className="grid gap-3 lg:grid-cols-2 items-start">
            <ClassPie classes={data.classes} totalPicks={data.picks} selected={selectedClass} onSelect={select} />
            <div className="flex flex-col gap-2">
              <h4 className="kta-small kta-lilac uppercase font-bold">{t('metaReportTitle')}</h4>
              <FactList prefix="m" facts={data.facts} />
            </div>
          </div>

          {selectedClass !== null && (
            <ClassDetail breedId={selectedClass} filters={filters} onClose={() => onSelectClass(null)} />
          )}

          <ClassTable classes={data.classes} selected={selectedClass} onSelect={select} />
          <MetaComps comps={data.comps} />
          {data.trend.length > 1 && <TrendTable trend={data.trend} classes={data.classes} onSelect={select} />}
        </>
      )}
    </section>
  );
}

export default MetaSection;
