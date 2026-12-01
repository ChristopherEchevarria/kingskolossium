/***
 * Path: /kingskolossium/src/features/kta/components/meta/TrendTable.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Pick share of every class in every tournament (oldest on the left) as a heat
 *   table: one hue, darker = a bigger share, the number always written in the cell. A line chart of 19
 *   classes would be unreadable; this reads row by row (a class across time) or column by column (one meta).
 *   Rows follow the overall order (most picked first); clicking a class opens its report.
 ***/

import type { KtaMetaClass, KtaTrendPoint } from '../../../../api/kta';
import { useBreedLookup } from '../../hooks/useBreedLookup';
import { useKtaT } from '../../i18n';
import { ClassIcon } from '../ClassIcon';

interface TrendTableProps {
  trend:    KtaTrendPoint[];
  classes:  KtaMetaClass[];
  onSelect: (breedId: number) => void;
}

export function TrendTable({ trend, classes, onSelect }: TrendTableProps) {
  const t = useKtaT();
  const lookup = useBreedLookup();
  const max = Math.max(1, ...trend.flatMap((p) => Object.values(p.shares)));

  return (
    <div className="kta-panel p-4 flex flex-col gap-2">
      <h4 className="kta-small kta-lilac uppercase font-bold">{t('trendTitle')}</h4>
      <p className="kta-small kta-muted">{t('trendNote')}</p>
      <div className="overflow-x-auto">
        <table className="kta-heat">
          <thead>
            <tr>
              <th />
              {trend.map((p) => (
                <th key={p.tournament_id} title={p.title ?? p.name}>
                  <span className="kta-heat__col">{p.name}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {classes.map((c) => (
              <tr key={c.breed_id} className="kta-row--click" onClick={() => onSelect(c.breed_id)}>
                <th className="kta-heat__row">
                  <span className="flex items-center gap-2">
                    <ClassIcon breedId={c.breed_id} size={24} />
                    <span className="truncate">{lookup(c.breed_id).name}</span>
                  </span>
                </th>
                {trend.map((p) => {
                  const share = p.shares[String(c.breed_id)] ?? 0;
                  return (
                    <td
                      key={p.tournament_id}
                      style={{ background: `rgba(51, 140, 237, ${0.06 + 0.84 * (share / max)})` }}
                      title={`${lookup(c.breed_id).name} · ${p.title ?? p.name}: ${share.toFixed(1)}%`}
                    >
                      {share ? share.toFixed(1) : '·'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TrendTable;
