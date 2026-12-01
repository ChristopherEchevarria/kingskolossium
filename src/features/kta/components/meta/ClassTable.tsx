/***
 * Path: /kingskolossium/src/features/kta/components/meta/ClassTable.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Every class of the filtered meta, most picked first: share of picks (with a bar),
 *   picks, presence in drafts, 1st-pick rate, W-D-L and win %. A row opens that class's report.
 ***/

import type { KtaMetaClass } from '../../../../api/kta';
import { useKtaT } from '../../i18n';
import { ClassCell, Wdl, pct } from './MetaBits';

interface ClassTableProps {
  classes:  KtaMetaClass[];
  selected: number | null;
  onSelect: (breedId: number) => void;
}

export function ClassTable({ classes, selected, onSelect }: ClassTableProps) {
  const t = useKtaT();
  const maxShare = Math.max(1, ...classes.map((c) => c.share));
  return (
    <div className="kta-panel p-4 flex flex-col gap-2">
      <h4 className="kta-small kta-lilac uppercase font-bold">{t('classTableTitle')}</h4>
      <div className="overflow-x-auto">
        <table className="kta-table">
          <thead>
            <tr>
              <th>{t('colClass')}</th>
              <th>{t('colShare')}</th>
              <th className="kta-num">{t('colPicks')}</th>
              <th className="kta-num">{t('colPresence')}</th>
              <th className="kta-num">{t('colFirstPick')}</th>
              <th>{t('colRecord')}</th>
              <th className="kta-num">{t('colWinPct')}</th>
            </tr>
          </thead>
          <tbody>
            {classes.map((c) => (
              <tr
                key={c.breed_id}
                className={`kta-row--click ${c.breed_id === selected ? 'kta-row--selected' : ''}`}
                onClick={() => onSelect(c.breed_id)}
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter') onSelect(c.breed_id); }}
              >
                <td><ClassCell breedId={c.breed_id} /></td>
                <td>
                  <span className="flex items-center gap-2">
                    <span className="kta-share-bar"><span style={{ width: `${(100 * c.share) / maxShare}%` }} /></span>
                    <span className="kta-num font-bold">{pct(c.share)}</span>
                  </span>
                </td>
                <td className="kta-num">{c.picks}</td>
                <td className="kta-num">{pct(c.presence)}</td>
                <td className="kta-num" title={`${t('pick1')}: ${c.pick_1} · ${t('pick2')}: ${c.pick_2} · ${t('pick3')}: ${c.pick_3}`}>
                  {pct(c.first_pick_pct)}
                </td>
                <td><Wdl wins={c.wins} draws={c.draws} losses={c.losses} /></td>
                <td className="kta-num">{pct(c.win_pct)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ClassTable;
