/***
Path: kingskolossium/src/features/build/components/GeneratedEquipmentCard.tsx
Created by: Christopher Echevarria
Date of creation: 30Jun2026
Purpose and Description: Single Crown AI ranked build suggestion card.
                         Renders rank badge, breed image, build name, constraint
                         characteristic labels, 16 slot item icons with green stroke
                         on constraint-locked items, interactive 1-5 star rating,
                         and Submit Rating button that locks after submission.
***/

import { useState } from 'react';
import { useBuildStore } from '../stores/buildStore';
import { useHeaderStore } from '../../header/stores/headerStore';
import { API_BASE_URL } from '../../../api/client';
import { parseLookId } from '../../common/popups/breedUtils';
import { submitRating } from '../../../api/ai';
import type { GeneratedSet, SlotItem } from '../../../api/ai';

// ── Slot display order — mirrors EquipmentActiveSlots row layout ──────────────
const EQUIP_ROW_KEYS = ['Helmet','Cape','Amulet','Ring1','Ring2','Belt','Boots','Weapon'];
const DOFUS_ROW_KEYS = ['Shield','Mount','Dofus1','Dofus2','Dofus3','Dofus4','Dofus5','Dofus6'];

// ── Rank badge styles ─────────────────────────────────────────────────────────
const RANK_STYLE: Record<number, { text: string; border: string; bg: string }> = {
  1: { text: '#C9A84C',              border: 'rgba(201,168,76,0.50)',  bg: 'rgba(201,168,76,0.15)'  },
  2: { text: '#A8A9AD',              border: 'rgba(168,169,173,0.50)', bg: 'rgba(168,169,173,0.12)' },
  3: { text: '#CD7F32',              border: 'rgba(205,127,50,0.50)',  bg: 'rgba(205,127,50,0.12)'  },
  4: { text: 'rgba(255,255,255,0.4)', border: 'rgba(255,255,255,0.15)', bg: 'rgba(255,255,255,0.05)' },
};

// ── Props ─────────────────────────────────────────────────────────────────────
interface GeneratedEquipmentCardProps {
  set:                  GeneratedSet;
  sessionId:            string;
  characteristicLabels?: string[];   // e.g. ["Agility", "Air Damage"] — passed from CommentPrompt chips
  onEquip?:             () => void;  // parent handles slot assignment — wired in Phase 1 CommentPrompt
}

// ── StarRating ────────────────────────────────────────────────────────────────
function StarRating({
  selectedRating,
  submitted,
  onSelect,
}: {
  selectedRating: number;
  submitted:      boolean;
  onSelect:       (rating: number) => void;
}) {
  const [hoverRating, setHoverRating] = useState(0);

  // While hovering: show hovered stars. After submit: freeze at selected.
  const displayRating = submitted
    ? selectedRating
    : hoverRating || selectedRating;

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          disabled={submitted}
          onMouseEnter={() => { if (!submitted) setHoverRating(star); }}
          onMouseLeave={() => { if (!submitted) setHoverRating(0); }}
          onClick={() => {
            if (submitted) return;
            // Clicking the already-selected star deselects it (returns to hover mode)
            onSelect(selectedRating === star ? 0 : star);
          }}
          className="leading-none transition-colors duration-100 disabled:cursor-default"
          style={{
            fontSize:  22,
            color: star <= displayRating ? '#C9A84C' : 'rgba(255,255,255,0.18)',
          }}
        >
          ★
        </button>
      ))}
    </div>
  );
}

// ── ItemSlotCell ──────────────────────────────────────────────────────────────
function ItemSlotCell({
  slotItem,
  isConstrained,
}: {
  slotItem:      SlotItem | null;
  isConstrained: boolean;
}) {
  return (
    <div
      title={slotItem?.name ?? ''}
      className="relative flex items-center justify-center rounded-md"
      style={{
        aspectRatio: '1 / 1',
        background:  slotItem ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.02)',
        border:      isConstrained
          ? '2px solid rgba(74,222,128,0.75)'    // green stroke — user-constrained item
          : '1px solid rgba(255,255,255,0.07)',
        boxShadow:   isConstrained ? '0 0 7px rgba(74,222,128,0.20)' : 'none',
      }}
    >
      {slotItem?.icon_id ? (
        <img
          src={`${API_BASE_URL}/assets/items/${slotItem.icon_id}-128.png`}
          alt={slotItem.name}
          className="w-4/5 h-4/5 object-contain"
          onError={(e) => { (e.target as HTMLImageElement).style.opacity = '0.2'; }}
        />
      ) : (
        <span className="w-1.5 h-1.5 rounded-full bg-white/10" />
      )}
    </div>
  );
}

// ── GeneratedEquipmentCard ────────────────────────────────────────────────────
export function GeneratedEquipmentCard({
  set,
  sessionId,
  characteristicLabels = [],
  onEquip,
}: GeneratedEquipmentCardProps) {
  const { breeds, breedId } = useBuildStore();
  const { language }        = useHeaderStore();

  const [selectedRating, setSelectedRating] = useState(0);
  const [submitted,      setSubmitted]      = useState(false);
  const [submitting,     setSubmitting]     = useState(false);

  // ── Breed head image ────────────────────────────────────────────────────────
  const breedEntry = breeds.find(b => b.breed_id === breedId) ?? null;
  const look       = breedEntry?.male_look ?? null;
  // TODO(10Oct2026, class heads): Head_<id>-64.png is named breed_id * 10 + (female ? 1 : 0), not the look's id
  //   (parseLookId) - the two only match for breeds 1-12, so Roublard, Zobal, Steamer, Eliotrope, Huppermage,
  //   Ouginak and Forgelance heads fail to load. Crown's fork has the fix: the_13th/crown/src/kk/.../breedUtils.ts headId().
  const lookId     = parseLookId(look);
  const breedSrc   = lookId
    ? `${API_BASE_URL}/api/assets/classes/Head_${lookId}-64.png?size=2x`
    : null;

  // ── Rank badge ──────────────────────────────────────────────────────────────
  const rankStyle = RANK_STYLE[set.rank] ?? RANK_STYLE[4];

  // ── Submit handler ──────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!selectedRating || submitted || submitting) return;
    setSubmitting(true);
    try {
      const entityIds = Object.values(set.slots)
        .map(s => s?.item_id)
        .filter((id): id is number => id != null);

      await submitRating({
        session_id: sessionId,
        card_rank:  set.rank,
        rating:     selectedRating,
        entity_ids: entityIds,
      });
      setSubmitted(true);
    } catch {
      // Silently fail — UNIQUE constraint on (session_id, card_rank) means
      // a double-submit is rejected by the DB; user doesn't need to see an error.
    } finally {
      setSubmitting(false);
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="liquid-glass rounded-xl border border-white/[0.08] flex flex-col gap-3 p-3">

      {/* ── Header row ── */}
      <div className="flex items-center gap-2.5">

        {/* Rank badge */}
        <div
          className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
                     font-mono text-sm font-bold border"
          style={{
            color:       rankStyle.text,
            borderColor: rankStyle.border,
            background:  rankStyle.bg,
          }}
        >
          {set.rank}
        </div>

        {/* Breed head */}
        <div
          className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center"
          style={{
            background:  'rgba(91,124,247,0.10)',
            border:      '1px solid rgba(91,124,247,0.25)',
          }}
        >
          {breedSrc ? (
            <img
              src={breedSrc}
              alt="breed"
              className="w-8 h-8 object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.opacity = '0.2';
              }}
            />
          ) : (
            <span className="font-mono text-[9px] text-white/20">?</span>
          )}
        </div>

        {/* Build name + constraint labels */}
        <div className="flex flex-col gap-0.5 flex-1 min-w-0">
          <span className="font-mono text-sm font-bold text-white/90 truncate">
            {set.name}
          </span>
          {/* Characteristic labels + locked item names */}
          {(characteristicLabels.length > 0 || set.constraint_item_ids.length > 0) && (
            <div className="flex flex-wrap gap-1">
              {characteristicLabels.map(label => (
                <span
                  key={label}
                  className="font-mono text-[9px] px-1.5 py-0.5 rounded"
                  style={{ background: 'rgba(201,168,76,0.12)', color: '#C9A84C', border: '1px solid rgba(201,168,76,0.25)' }}
                >
                  {label}
                </span>
              ))}
              {set.constraint_item_ids.map(iid => {
                const name = Object.values(set.slots).find(s => s?.item_id === iid)?.name;
                if (!name) return null;
                return (
                  <span
                    key={iid}
                    className="font-mono text-[9px] px-1.5 py-0.5 rounded"
                    style={{ background: 'rgba(74,222,128,0.10)', color: 'rgba(74,222,128,0.85)', border: '1px solid rgba(74,222,128,0.25)' }}
                  >
                    🔒 {name}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Equip button */}
        <button
          onClick={onEquip}
          disabled={!onEquip}
          className="flex-shrink-0 h-8 px-3 rounded-lg font-mono text-xs font-bold
                     border transition-all duration-150
                     bg-[rgba(91,192,245,0.10)] border-[#5BC0F5]/25 text-[#5BC0F5]
                     hover:bg-[rgba(91,192,245,0.20)] hover:border-[#5BC0F5]/55
                     disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Equip
        </button>
      </div>

      {/* ── Item grid ── */}
      <div className="flex flex-col gap-1">
        <div className="grid grid-cols-8 gap-1">
          {EQUIP_ROW_KEYS.map((key) => (
            <ItemSlotCell
              key={key}
              slotItem={set.slots[key] ?? null}
              isConstrained={
                set.slots[key] != null &&
                set.constraint_item_ids.includes(set.slots[key]!.item_id)
              }
            />
          ))}
        </div>
        <div className="grid grid-cols-8 gap-1">
          {DOFUS_ROW_KEYS.map((key) => (
            <ItemSlotCell
              key={key}
              slotItem={set.slots[key] ?? null}
              isConstrained={
                set.slots[key] != null &&
                set.constraint_item_ids.includes(set.slots[key]!.item_id)
              }
            />
          ))}
        </div>
      </div>

      {/* ── Footer: star rating + submit ── */}
      <div className="flex items-center justify-between pt-1.5 border-t border-white/[0.06]">
        <StarRating
          selectedRating={selectedRating}
          submitted={submitted}
          onSelect={setSelectedRating}
        />

        <button
          onClick={handleSubmit}
          disabled={!selectedRating || submitted || submitting}
          className="h-8 px-4 rounded-lg font-mono text-xs font-bold border
                     transition-all duration-150
                     disabled:opacity-30 disabled:cursor-not-allowed"
          style={
            submitted
              ? { background: 'rgba(201,168,76,0.15)', borderColor: 'rgba(201,168,76,0.40)', color: '#C9A84C' }
              : { background: 'rgba(91,192,245,0.10)',  borderColor: 'rgba(91,192,245,0.30)', color: '#5BC0F5' }
          }
        >
          {submitting ? '…' : submitted ? `★ ${selectedRating}` : 'Submit Rating'}
        </button>
      </div>

    </div>
  );
}

export default GeneratedEquipmentCard;