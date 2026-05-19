/***
 * Path: kingskolossium/src/features/build/components/share_page/PrimaryStats.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 18May2026
 * Purpose and Description: Read-only Primary Stats card for BuildSharePage.
 *   Same 4-column layout (Label · Base · Scroll · Total) but all values are
 *   plain text — no editable inputs. Footer row (Reset / pool remaining / +100)
 *   is omitted entirely.
 ***/

import { useBuildStore }             from '../../stores/buildStore';
import { useHeaderStore }            from '../../../header/stores/headerStore';
import { useEquipmentTotals }        from '../../hooks/useEquipmentTotals';
import { statColor, totalStatValue } from '../../utils/combatBaseValues';
import { STAT_GROUPS }               from '../../characteristicGroups';
import { PRIMARY_STAT_IDS,
         PRIMARY_STAT_CHAR_ID }      from '../../primaryStats';
import type { PrimaryStatId }        from '../../primaryStats';
import { CHARACTERISTIC_ICON_BASE,
         CHARACTERISTIC_ICON_FALLBACK } from '../../utils/effectUtils';

export function PrimaryStats() {
  const characteristics = useBuildStore(s => s.characteristics);
  const characterLevel  = useBuildStore(s => s.characterLevel);
  const basePoints      = useBuildStore(s => s.basePoints);
  const scrollPoints    = useBuildStore(s => s.scrollPoints);
  const language        = useHeaderStore(s => s.language);
  const equipTotals     = useEquipmentTotals();
  const lang            = language as 'en' | 'fr' | 'es';

  const elementIdByStatId: Record<PrimaryStatId, number> = (() => {
    const map = {} as Record<PrimaryStatId, number>;
    STAT_GROUPS.primary.stats.forEach(entry => {
      const match = PRIMARY_STAT_IDS.find(sid => PRIMARY_STAT_CHAR_ID[sid] === entry.characteristic_id);
      if (match) map[match] = entry.element_id;
    });
    return map;
  })();

  return (
    <div className="liquid-glass rounded-xl p-3 flex flex-col gap-1.5">
      <span className="font-mono text-[9px] text-white/25 uppercase tracking-widest mb-0.5">
        {STAT_GROUPS.primary.label}
      </span>

      {/* Column headers */}
      <div className="grid grid-cols-[1fr,48px,48px,48px] gap-x-1 mb-0.5">
        <span />
        <span className="font-mono text-[9px] text-white/30 text-center">Base</span>
        <span className="font-mono text-[9px] text-white/30 text-center">Scroll</span>
        <span className="font-mono text-[9px] text-white/30 text-center">Total</span>
      </div>

      {PRIMARY_STAT_IDS.map(statId => {
        const charId    = PRIMARY_STAT_CHAR_ID[statId];
        const char      = characteristics[charId];
        const label     = char ? (char[`name_${lang}`] || char.name_en) : `[${charId}]`;
        const entry     = STAT_GROUPS.primary.stats.find(s => s.characteristic_id === charId);
        const icon      = entry?.icon ?? '';
        const elementId = elementIdByStatId[statId] ?? 0;

        const base       = basePoints[statId];
        const scrolled   = scrollPoints[statId];
        const equipDelta = equipTotals[elementId] ?? 0;
        const total      = totalStatValue(elementId, equipDelta, characterLevel) + base + scrolled;
        const color      = statColor(equipDelta);

        return (
          <div key={statId} className="grid grid-cols-[1fr,48px,48px,48px] gap-x-1 items-center">
            <div className="flex items-center gap-1.5 min-w-0">
              {icon && (
                <img
                  src={`${CHARACTERISTIC_ICON_BASE}/${icon}`}
                  alt=""
                  className="w-4 h-4 object-contain flex-shrink-0"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = CHARACTERISTIC_ICON_FALLBACK; }}
                />
              )}
              <span className="font-mono text-[10px] text-white/50 truncate">{label}</span>
            </div>

            {/* Base — read-only text */}
            <span className="font-mono text-[10px] text-white/70 tabular-nums text-center">
              {base}
            </span>

            {/* Scroll — read-only text */}
            <span className="font-mono text-[10px] text-white/70 tabular-nums text-center">
              {scrolled}
            </span>

            {/* Total */}
            <span className="font-mono text-[10px] font-bold tabular-nums text-center" style={{ color }}>
              {total > 0 ? `+${total}` : total}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default PrimaryStats;
