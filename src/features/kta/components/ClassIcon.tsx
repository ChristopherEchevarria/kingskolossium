/***
 * Path: /kingskolossium/src/features/kta/components/ClassIcon.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: One class head (from the game's own class images) with its name in the site
 *   language as tooltip. `dead` greys it out with a red × like KTA does.
 ***/

import { useBreedLookup } from '../hooks/useBreedLookup';

interface ClassIconProps {
  breedId: number;
  size?:   number;
  dead?:   boolean;
}

export function ClassIcon({ breedId, size = 40, dead = false }: ClassIconProps) {
  const lookup = useBreedLookup();
  const { name, headUrl } = lookup(breedId);

  return (
    <span className={`kta-class ${dead ? 'kta-class--dead' : ''}`} title={name}>
      {headUrl
        ? <img src={headUrl} alt={name} width={size} height={size} loading="lazy" />
        : <span className="kta-class__fallback" style={{ width: size, height: size }}>{name.slice(0, 3)}</span>}
    </span>
  );
}

export default ClassIcon;
