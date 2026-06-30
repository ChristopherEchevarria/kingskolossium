/***
Path: kingskolossium/src/features/build/components/filters/CharacteristicFilter.tsx
Created by: Christopher Echevarria
Date of creation: 29Jun2026
Purpose and Description: Characteristic filter pills — filters EquipmentGrid by element_id.
  All characteristics from STAT_GROUPS shown as icon + label pills. Multi-select toggle.
  "All" pill = no characteristic filter active. Works in synergy with TypeFilter.
  Active element_ids forwarded to GET /api/equipment/?element_ids=...
***/

import { useBuildStore }              from '../../stores/buildStore';
import { useHeaderStore }             from '../../../header/stores/headerStore';
import { STAT_GROUPS }                from '../../characteristicGroups';
import { CHARACTERISTIC_ICON_BASE }   from '../../utils/effectUtils';

// Flatten all STAT_GROUPS stat entries — preserves group insertion order
const ALL_STATS = Object.values(STAT_GROUPS).flatMap(g => g.stats);

export function CharacteristicFilter() {
  const {
    characteristics,
    activeCharacteristicFilters,
    toggleCharacteristicFilter,
    resetCharacteristicFilters,
  } = useBuildStore();

  const { language } = useHeaderStore();
  const lang = language as 'en' | 'fr' | 'es';

  const hasActiveFilters = activeCharacteristicFilters.size > 0;

  return (
    <div
      className="rounded-xl px-3 py-2 flex flex-wrap gap-1.5"
      style={{
        background: 'rgba(0, 95, 142, 0.35)',
        border:     '1px solid rgba(91, 192, 245, 0.22)',
      }}
    >

      {/* "All" pill — active when no characteristic filters selected */}
      <button
        onClick={resetCharacteristicFilters}
        style={
          !hasActiveFilters
            ? { background: 'rgba(255,255,255,0.15)', borderColor: 'rgba(255,255,255,0.4)', color: '#fff' }
            : { background: 'rgba(255,255,255,0.05)', borderColor: 'transparent',           color: 'rgba(255,255,255,0.35)' }
        }
        className="
          h-6 px-2.5 rounded-md text-[10px] font-mono font-bold
          transition-all duration-150 border flex items-center justify-center
        "
      >
        All
      </button>

      {/* Characteristic pills */}
      {ALL_STATS.map(({ characteristic_id, element_id, icon }) => {
        const char    = characteristics[characteristic_id];
        const label   = char ? (char[`name_${lang}`] || char.name_en) : icon.replace('.png', '');
        const isActive = activeCharacteristicFilters.has(element_id);

        return (
          <button
            key={characteristic_id}
            onClick={() => toggleCharacteristicFilter(element_id)}
            title={label}
            style={
              isActive
                ? { background: 'rgba(91,192,245,0.20)', borderColor: '#5BC0F5', color: '#fff' }
                : { background: 'rgba(255,255,255,0.05)', borderColor: 'transparent', color: 'rgba(255,255,255,0.40)' }
            }
            className="
              h-6 px-2 rounded-md text-[10px] font-mono font-bold
              transition-all duration-150 border
              flex items-center gap-1
              hover:brightness-125
            "
          >
            <img
              src={`${CHARACTERISTIC_ICON_BASE}/${icon}`}
              alt=""
              className="w-3 h-3 flex-shrink-0 object-contain"
              style={{ opacity: isActive ? 1 : 0.45 }}
            />
            <span className="max-w-[72px] truncate">{label}</span>
          </button>
        );
      })}

    </div>
  );
}

export default CharacteristicFilter;