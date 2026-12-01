/***
 * Path: /kingskolossium/src/features/kta/components/meta/MetaBits.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Small shared pieces of the Class & Meta section: the categorical colours of the
 *   pick-share pie (checked for colour-blind separation and 3:1 contrast on the KTA dark surface), a W-D-L
 *   line in KTA colours, a percentage formatter and a class cell (head + name in the site language).
 ***/

import { useBreedLookup } from '../../hooks/useBreedLookup';
import { ClassIcon } from '../ClassIcon';

// 10 dark-mode categorical colours (blue, orange, aqua, yellow, magenta, green, violet, red, cyan, olive) for the
// top 10 classes; "Other" is neutral grey. Validated 01Dec2026 against surface #2b1f38: lightness band, chroma,
// adjacent CVD ΔE ≥ 10.1, normal-vision ΔE ≥ 18.7, contrast ≥ 3:1. The legend names every slice with its class
// head, so identity never rests on colour alone.
export const SLICE_COLORS = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263',
                             '#1fa2b4', '#a8a23a'];
export const OTHER_COLOR = '#6b6475';

export function pct(value: number | null | undefined, digits = 1): string {
  return value == null ? '—' : `${value.toFixed(digits)}%`;
}

export function Wdl({ wins, draws, losses }: { wins: number; draws: number; losses: number }) {
  return (
    <span className="font-bold whitespace-nowrap">
      <span className="kta-win">{wins}</span>
      <span className="kta-draw"> - {draws} - </span>
      <span className="kta-loss">{losses}</span>
    </span>
  );
}

export function ClassCell({ breedId, size = 30 }: { breedId: number; size?: number }) {
  const lookup = useBreedLookup();
  return (
    <span className="flex items-center gap-2 min-w-0">
      <ClassIcon breedId={breedId} size={size} />
      <span className="truncate">{lookup(breedId).name}</span>
    </span>
  );
}
