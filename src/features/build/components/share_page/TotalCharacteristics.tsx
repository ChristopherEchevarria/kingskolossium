/***
 * Path: kingskolossium/src/features/build/components/share_page/TotalCharacteristics.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 18May2026
 * Purpose and Description: Stat layout shell for BuildSharePage.
 *   Imports the read-only PrimaryStats from share_page/.
 *   Layout (container queries):
 *     < 420px  — 1 column stacked
 *     420-699px — 2 columns
 *     ≥ 700px  — 3 columns:
 *                Row 1: Secondary | Combat | Primary
 *                Row 2: (empty)   | Elemental | SecondaryDamage
 ***/

import { PrimaryStats }         from './PrimaryStats';
import { ElementalStats }       from './ElementalStats';
import { CombatStats }          from '../../components/totals/CombatStats';
import { SecondaryStats }       from '../../components/totals/SecondaryStats';
import { SecondaryDamageStats } from '../../components/totals/SecondaryDamageStats';

export function TotalCharacteristics() {
  return (
    <>
      <style>{`
        .share-totals-ctr {
          container-type: inline-size;
          container-name: share-totals;
        }

        .share-totals-grid {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .share-totals-combat,
        .share-totals-primary,
        .share-totals-secondary,
        .share-totals-elemental,
        .share-totals-secondarydamage {
          height: 100%;
        }

        .share-totals-combat          > *,
        .share-totals-primary         > *,
        .share-totals-secondary       > *,
        .share-totals-elemental       > *,
        .share-totals-secondarydamage > * {
          height: 100%;
        }

        /* ── 2-col @ 420px ───────────────────────────────── */
        @container share-totals (min-width: 420px) {
          .share-totals-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            grid-auto-rows: auto;
            align-items: stretch;
            gap: 0.5rem;
          }
          .share-totals-primary         { order: 1; }
          .share-totals-combat          { order: 2; }
          .share-totals-secondary       { order: 3; }
          .share-totals-secondarydamage { order: 4; }
          .share-totals-elemental       { order: 5; grid-column: span 2;}
        }

        @container share-totals (min-width: 700px) {
          .share-totals-grid {
            grid-template-columns: 1fr 1fr 1fr;
          }
          .share-totals-primary         { order: 1; grid-column: unset; }
          .share-totals-combat          { order: 2; grid-column: unset; }
          .share-totals-secondary       { order: 3; grid-column: unset; }
          .share-totals-elemental       { order: 4; grid-column: span 2; }
          .share-totals-secondarydamage { order: 5; grid-column: unset; }
        }

      `}</style>

      <div className="share-totals-ctr">
        <div className="share-totals-grid">
          <div className="share-totals-secondary">       <SecondaryStats />       </div>
          <div className="share-totals-combat">          <CombatStats />          </div>
          <div className="share-totals-primary">         <PrimaryStats />         </div>
          {/* Spacer fills col-1 row-2 at 3-col so Elemental + SecDmg sit bottom-right */}
          <div className="share-totals-elemental">       <ElementalStats />       </div>
          <div className="share-totals-secondarydamage"> <SecondaryDamageStats /> </div>
        </div>
      </div>
    </>
  );
}

export default TotalCharacteristics;
