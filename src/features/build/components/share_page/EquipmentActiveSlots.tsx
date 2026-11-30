/***
 * Path: kingskolossium/src/features/build/components/share_page/EquipmentActiveSlots.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 18May2026
 * Purpose and Description: Read-only slot grid for BuildSharePage.
 *   Displays equipped items and breed — no save form, no clear button,
 *   no click handlers, no drag-and-drop. Pure display.
 ***/

import { useBuildStore }      from '../../stores/buildStore';
import { useHeaderStore }     from '../../../header/stores/headerStore';
import { EQUIP_ROW, DOFUS_ROW, SLOT_LABEL, SLOT_ACCEPTS, type SlotId } from '../../slots';
import { SUPER_TYPE_CARD_COLORS, DEFAULT_CARD_COLOR } from '../card/cardColors';
import { API_BASE_URL }       from '../../../../api/client';
import { parseLookId } from '../../../common/popups/breedUtils';
// ── SlotCell ──────────────────────────────────────────────────────────────────

function SlotCell({ slotId }: { slotId: SlotId }) {
  const equipped = useBuildStore(s => s.equipped);
  const item     = equipped[slotId];

  const accentId = item?.super_type_id ?? SLOT_ACCEPTS[slotId][0] ?? 0;
  const colors   = SUPER_TYPE_CARD_COLORS[accentId] ?? DEFAULT_CARD_COLOR;

  return (
    <div
      className="relative flex items-center justify-center rounded-lg border w-full"
      style={{
        aspectRatio: '1 / 1',
        background:  item ? colors.bg     : 'rgba(255,255,255,0.03)',
        borderColor: item ? colors.border : 'rgba(255,255,255,0.08)',
      }}
    >
      {item ? (
        <img
          src={`${API_BASE_URL}/assets/items/${item.icon_id}-128.png`}
          alt={item.name}
          className="w-4/5 h-4/5 object-contain"
          onError={(e) => { (e.target as HTMLImageElement).style.opacity = '0.3'; }}
        />
      ) : (
        <span
          className="font-mono text-[8px] text-center leading-tight px-0.5"
          style={{ color: 'rgba(255,255,255,0.18)' }}
        >
          {SLOT_LABEL[slotId]}
        </span>
      )}
    </div>
  );
}

// ── BreedCell ─────────────────────────────────────────────────────────────────

function BreedCell() {
  const { breedId, gender, breeds } = useBuildStore();
  const { language }                = useHeaderStore();

  const entry   = breeds.find(b => b.breed_id === breedId) ?? null;
  const look    = entry ? (gender === 'male' ? entry.male_look : entry.female_look) : null;
  // TODO(10Oct2026, class heads): Head_<id>-64.png is named breed_id * 10 + (female ? 1 : 0), not the look's id
  //   (parseLookId) - the two only match for breeds 1-12, so Roublard, Zobal, Steamer, Eliotrope, Huppermage,
  //   Ouginak and Forgelance heads fail to load. Crown's fork has the fix: the_13th/crown/src/kk/.../breedUtils.ts headId().
  const lookId  = parseLookId(look);
  const headSrc = lookId
    ? `${API_BASE_URL}/api/assets/classes/Head_${lookId}-64.png?size=2x`
    : null;

  return (
    <div
      className="flex flex-col items-center justify-center rounded-lg border select-none"
      style={{
        background:  entry ? 'rgba(91,124,247,0.10)' : 'rgba(255,255,255,0.02)',
        borderColor: entry ? 'rgba(91,124,247,0.35)' : 'rgba(255,255,255,0.06)',
        minWidth: 52,
        width:    52,
        alignSelf: 'stretch',
      }}
    >
      {headSrc ? (
        <img
          src={headSrc}
          alt={`breed-${breedId}`}
          className="w-10 h-10 object-contain"
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.opacity = '0.2'; }}
        />
      ) : (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-7 h-7 mb-1"
          style={{ color: 'rgba(255,255,255,0.10)' }}
        >
          <circle cx="12" cy="8" r="4" fill="currentColor" />
          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" fill="currentColor" />
        </svg>
      )}
      <span
        className="font-mono text-[7px] text-center leading-tight mt-0.5"
        style={{ color: 'rgba(255,255,255,0.15)' }}
      >
        {entry
          ? (entry[`name_${language}` as 'name_en' | 'name_fr' | 'name_es'] ?? entry.name_en)
          : 'Class'}
      </span>
    </div>
  );
}

// ── EquipmentActiveSlots (read-only) ──────────────────────────────────────────

export function EquipmentActiveSlots() {
  return (
    <div className="liquid-glass rounded-xl p-3 flex flex-col gap-2">

      {/* Header — label only, no clear button */}
      <div className="flex items-center px-1">
        <span className="font-mono text-[10px] text-white/40 uppercase tracking-widest">
          Equipment
        </span>
      </div>

      {/* Body: breed column left + 8-col slot grid right */}
      <div className="flex gap-2 items-stretch">
        <BreedCell />
        <div className="flex flex-col gap-1.5 flex-1 min-w-0">
          <div className="grid grid-cols-8 gap-1.5">
            {EQUIP_ROW.map(slotId => <SlotCell key={slotId} slotId={slotId} />)}
          </div>
          <div className="grid grid-cols-8 gap-1.5">
            {DOFUS_ROW.map(slotId => <SlotCell key={slotId} slotId={slotId} />)}
          </div>
        </div>
      </div>

    </div>
  );
}

export default EquipmentActiveSlots;
