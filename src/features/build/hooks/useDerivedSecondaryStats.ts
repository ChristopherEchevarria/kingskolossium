/***
Path: /kingskolossium/src/features/build/hooks/useDerivedSecondaryStats.ts
Created by: Christopher Echevarria
Date of creation: 24Jun2026
Purpose and Description: Computes secondary stat bonuses derived from total primary
  characteristics (equipment + base + scroll). These derivations are not present on
  item effects directly — they come from the character's primary stat totals.

  Formulas (Dofus Ground Truth):
    Lock / Dodge           += floor(Agility / 10)
    AP Parry / MP Parry    += floor(Wisdom  / 10)
    AP Reduction / MP Red  += floor(Wisdom  / 10)
    Prospecting            += floor(Chance  / 10)
    Pods                   += Strength × 5
    Initiative              = Strength + Intelligence + Chance + Agility
***/

import { useMemo }            from 'react';
import { useBuildStore }      from '../stores/buildStore';
import { useEquipmentTotals } from './useEquipmentTotals';

// Primary stat element_ids (from characteristicGroups.ts)
const EID_STRENGTH     = 45;
const EID_INTELLIGENCE = 13;
const EID_CHANCE       = 22;
const EID_AGILITY      = 36;
const EID_WISDOM       = 10;

// Derived secondary stat element_ids
const EID_LOCK         = 26;
const EID_DODGE        = 59;
const EID_AP_PARRY     = 75;
const EID_MP_PARRY     = 39;
const EID_AP_REDUCTION = 64;
const EID_MP_REDUCTION = 50;
const EID_INITIATIVE   = 24;
const EID_PROSPECTING  = 25;
const EID_PODS         = 220;

/**
 * Returns a Record<element_id, derivedBonus> of secondary stat bonuses
 * sourced from primary characteristics, not from equipment directly.
 *
 * Consumers ADD these on top of equipTotals + any fixed base values.
 */
export function useDerivedSecondaryStats(): Record<number, number> {
  const equipTotals  = useEquipmentTotals();
  const basePoints   = useBuildStore(s => s.basePoints);
  const scrollPoints = useBuildStore(s => s.scrollPoints);

  return useMemo(() => {
    const totalStrength     = (equipTotals[EID_STRENGTH]     ?? 0) + (basePoints.strength     ?? 0) + (scrollPoints.strength     ?? 0);
    const totalIntelligence = (equipTotals[EID_INTELLIGENCE] ?? 0) + (basePoints.intelligence ?? 0) + (scrollPoints.intelligence ?? 0);
    const totalChance       = (equipTotals[EID_CHANCE]       ?? 0) + (basePoints.chance       ?? 0) + (scrollPoints.chance       ?? 0);
    const totalAgility      = (equipTotals[EID_AGILITY]      ?? 0) + (basePoints.agility      ?? 0) + (scrollPoints.agility      ?? 0);
    const totalWisdom       = (equipTotals[EID_WISDOM]       ?? 0) + (basePoints.wisdom       ?? 0) + (scrollPoints.wisdom       ?? 0);

    const fromAgility = Math.floor(totalAgility / 10);
    const fromWisdom  = Math.floor(totalWisdom  / 10);
    const fromChance  = Math.floor(totalChance  / 10);

    return {
      [EID_LOCK]:         fromAgility,
      [EID_DODGE]:        fromAgility,
      [EID_AP_PARRY]:     fromWisdom,
      [EID_MP_PARRY]:     fromWisdom,
      [EID_AP_REDUCTION]: fromWisdom,
      [EID_MP_REDUCTION]: fromWisdom,
      [EID_PROSPECTING]:  fromChance,
      [EID_PODS]:         totalStrength * 5,
      [EID_INITIATIVE]:   totalStrength + totalIntelligence + totalChance + totalAgility,
    };
  }, [equipTotals, basePoints, scrollPoints]);
}