/***
Path: kingskolossium/src/features/build/components/CrownDevPreview.tsx
Created by: Christopher Echevarria
Date of creation: 30Jun2026
Purpose and Description: DEV-ONLY harness. Adapts the crownResponse.json fixture
                         (old slot schema: number|null) to the new SlotItem shape
                         so GeneratedEquipmentCard can be tested without a live backend.
                         Delete or gate behind import.meta.env.DEV when CommentPrompt is wired.
***/

import crownFixture from './__fixtures__/crownResponse.json';
import { GeneratedEquipmentCard } from './GeneratedEquipmentCard';
import type { GeneratedSet, SlotItem } from '../../../api/ai';

// Transforms old fixture slots (number | null) → new SlotItem shape.
// icon_id is null because the fixture pre-dates the backend change — images
// will show as placeholder dots, which is fine for layout testing.
function adaptSet(raw: typeof crownFixture.sets[number]): GeneratedSet {
  const slots: Record<string, SlotItem | null> = {};
  for (const [key, val] of Object.entries(raw.slots)) {
    slots[key] = val != null
      ? { item_id: val as number, icon_id: null, name: key }
      : null;
  }
  return {
    ...raw,
    slots,
    constraint_item_ids: raw.constraint_item_ids as number[],
  };
}

export function CrownDevPreview() {
  const sets = crownFixture.sets.map(adaptSet);

  return (
    <div className="p-3 flex flex-col gap-3">
      <p className="font-mono text-[10px] text-[#C9A84C]/50 text-center tracking-widest">
        ♛ DEV FIXTURE · {crownFixture.latency_ms}ms · {crownFixture.model}
      </p>
      {sets.map((set) => (
        <GeneratedEquipmentCard
          key={set.rank}
          set={set}
          sessionId={crownFixture.session_id}
          characteristicLabels={['Agility', 'Air Damage', 'Fire', 'Water']}
          onEquip={() => console.log(`[DEV] Equip rank ${set.rank}`)}
        />
      ))}
    </div>
  );
}

export default CrownDevPreview;