/***
Path: kingskolossium/src/features/build/components/CrownBuildGenerator.tsx
Created by: Christopher Echevarria
Date of creation: 30Jun2026
Purpose and Description: Crown AI Phase 1 — Set Builder UI. Reads active build
                         constraints from buildStore (breed, level, element filters,
                         locked slots), accepts an optional text prompt, and calls
                         /api/ai/set-builder via crownStore.generateBuild(). Renders
                         4 ranked GeneratedEquipmentCards when results arrive.
***/

import { useState } from 'react';
import { useCrownStore }   from '../stores/crownStore';
import { useBuildStore }   from '../stores/buildStore';
import { useHeaderStore }  from '../../header/stores/headerStore';
import { STAT_GROUPS }     from '../characteristicGroups';
import { CHARACTERISTIC_ICON_BASE } from '../utils/effectUtils';
import { GeneratedEquipmentCard }   from './GeneratedEquipmentCard';
import type { SetBuilderRequest, LockedSlot } from '../../../api/ai';
import type { SlotId } from '../slots';

// ── SlotId (lowercase) → API key (capitalized) ────────────────────────────────
const SLOT_TO_API_KEY: Record<string, string> = {
  helmet: 'Helmet', cape: 'Cape',   amulet: 'Amulet',
  ring1:  'Ring1',  ring2:  'Ring2', belt:   'Belt',
  boots:  'Boots',  weapon: 'Weapon', shield: 'Shield',
  mount:  'Mount',  dofus1: 'Dofus1', dofus2: 'Dofus2',
  dofus3: 'Dofus3', dofus4: 'Dofus4', dofus5: 'Dofus5', dofus6: 'Dofus6',
};

// Flatten all stat entries so we can look up element_id → characteristic_id
const ALL_STATS = Object.values(STAT_GROUPS).flatMap(g => g.stats);

// ─────────────────────────────────────────────────────────────────────────────

export function CrownBuildGenerator() {
  const { isLoading, error, aiResults, crownSessionId, clearResults, generateBuild } = useCrownStore();
  const {
    breedId, breeds, characterLevel,
    activeCharacteristicFilters, characteristics,
    equipped, applyRecommendation,
  } = useBuildStore();
  const { language } = useHeaderStore();
  const lang = language as 'en' | 'fr' | 'es';

  const [promptText, setPromptText] = useState('');

  // ── Derive constraint display data ────────────────────────────────────────

  const breed = breeds.find(b => b.breed_id === breedId) ?? null;

  // element_id → characteristic label (for chips + card labels)
  const activeCharLabels: { element_id: number; label: string; icon: string }[] =
    ALL_STATS
      .filter(s => activeCharacteristicFilters.has(s.element_id))
      .map(s => {
        const char  = characteristics[s.characteristic_id];
        const label = char ? (char[`name_${lang}`] || char.name_en) : s.icon.replace('.png', '');
        return { element_id: s.element_id, label, icon: s.icon };
      });

  // Equipped items that will be sent as locked_slots
  const lockedSlots: LockedSlot[] = (Object.entries(equipped) as [SlotId, typeof equipped[SlotId]][])
    .filter(([, item]) => item !== null)
    .map(([slotId, item]) => ({
      slot_key: SLOT_TO_API_KEY[slotId] ?? slotId,
      item_id:  item!.item_id,
      icon_id:  item!.icon_id ?? null,
      name:     item!.name,
    }));

  // ── Generate ──────────────────────────────────────────────────────────────

  const handleGenerate = () => {
    if (isLoading) return;

    const request: SetBuilderRequest = {
      optional_text:    promptText.trim(),
      language,
      character_level:  characterLevel,
      breed_id:         breedId ?? 1,
      element_ids:      [...activeCharacteristicFilters],
      locked_slots:     lockedSlots,
      stat_constraints: [],   // Phase 2
    };

    generateBuild(request);
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col">

      {/* ── Header ── */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.08]">
        <div className="flex items-center gap-2">
          <span className="text-[#C9A84C] font-mono text-xs font-bold tracking-widest">
            ♛ CROWN AI
          </span>
          <span className="text-white/20 font-mono text-[9px] tracking-widest">SET BUILDER</span>
        </div>
        <button
          onClick={clearResults}
          className="text-white/25 hover:text-white/50 font-mono text-[10px] transition-colors duration-150"
        >
          Clear
        </button>
      </div>

      {/* ── Constraint chips (read-only — shows exactly what gets sent to AI) ── */}
      <div className="px-4 pt-3 pb-0 flex flex-wrap gap-1.5">

        {/* Level */}
        <span className="chip-crown">Lvl {characterLevel}</span>

        {/* Breed */}
        {breed && (
          <span className="chip-crown">{breed.name_en}</span>
        )}

        {/* Active element filters */}
        {activeCharLabels.map(({ element_id, label, icon }) => (
          <span key={element_id} className="chip-crown flex items-center gap-1">
            <img
              src={`${CHARACTERISTIC_ICON_BASE}/${icon}`}
              alt=""
              className="w-3 h-3 object-contain"
            />
            {label}
          </span>
        ))}

        {/* Locked slots */}
        {lockedSlots.map(ls => {
          const slotId = Object.keys(SLOT_TO_API_KEY).find(
            k => SLOT_TO_API_KEY[k] === ls.slot_key
          ) as SlotId | undefined;
          const item = slotId ? equipped[slotId] : null;
          if (!item) return null;
          return (
            <span key={ls.slot_key} className="chip-lock flex items-center gap-1">
              🔒 {item.name}
            </span>
          );
        })}

        {/* Fallback when nothing is set */}
        {!breed && activeCharLabels.length === 0 && lockedSlots.length === 0 && (
          <span className="font-mono text-[9px] text-white/20 tracking-widest">
            No constraints set — select a breed or element filters above
          </span>
        )}
      </div>

      {/* ── Prompt input ── */}
      <div className="flex items-end gap-2 px-4 pt-3 pb-3 border-b border-white/[0.08]">
        <textarea
          value={promptText}
          onChange={(e) => setPromptText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleGenerate(); }
          }}
          disabled={isLoading}
          placeholder="Optional: focus hint for Crown… (e.g. 'max critical damage, prioritize AP')"
          rows={2}
          className="
            flex-1 bg-transparent outline-none resize-none
            font-mono text-xs text-white/70 placeholder-white/20
            caret-[#C9A84C] leading-relaxed disabled:opacity-40
          "
        />
        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className={`
            flex-shrink-0 h-8 px-4 rounded-lg font-mono text-xs font-bold
            border transition-all duration-150
            ${isLoading
              ? 'border-white/10 text-white/20 cursor-default'
              : 'border-[#C9A84C]/30 text-[#C9A84C] hover:bg-[rgba(201,168,76,0.12)] hover:border-[#C9A84C]/50'
            }
          `}
        >
          {isLoading ? 'Generating…' : 'Generate ♛'}
        </button>
      </div>

      {/* ── Loading state ── */}
      {isLoading && (
        <div className="px-4 py-6 flex flex-col items-center gap-2">
          <span className="text-[#C9A84C] font-mono text-xs font-bold animate-pulse tracking-widest">
            ♛ CROWN IS ANALYZING YOUR BUILD…
          </span>
          <span className="text-white/20 font-mono text-[9px]">
            This may take up to 90 seconds
          </span>
        </div>
      )}

      {/* ── Error ── */}
      {error && !isLoading && (
        <div className="mx-4 mt-3 px-3 py-2 rounded-lg bg-[rgba(226,75,74,0.08)] border border-[#E24B4A]/20">
          <span className="text-[#E24B4A] font-mono text-xs">{error}</span>
        </div>
      )}

      {/* ── Results ── */}
      {aiResults && crownSessionId && !isLoading && (
        <div className="flex flex-col gap-3 px-4 py-3">
          {aiResults.map(set => (
            <GeneratedEquipmentCard
              key={set.rank}
              set={set}
              sessionId={crownSessionId}
              characteristicLabels={activeCharLabels.map(c => c.label)}
              onEquip={() => applyRecommendation(set.slots)}

            />
          ))}
        </div>
      )}

    </div>
  );
}

export default CrownBuildGenerator;