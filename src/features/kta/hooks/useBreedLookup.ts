/***
 * Path: /kingskolossium/src/features/kta/hooks/useBreedLookup.ts
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: breed_id -> { name in the site language, class head image URL }.
 *   Uses the breeds already loaded into buildStore by useReferenceData, so no extra request.
 *   Head image from classHeadUrl (breedUtils): Head_{breed_id}{0 male | 1 female}-64.png.
 ***/

import { useMemo } from 'react';
import { useBuildStore }   from '../../build/stores/buildStore';
import { useHeaderStore }  from '../../header/stores/headerStore';
import { classHeadUrl }    from '../../common/popups/breedUtils';

export interface BreedDisplay {
  name:    string;
  headUrl: string | null;
}

export function useBreedLookup(): (breedId: number) => BreedDisplay {
  const breeds       = useBuildStore((s) => s.breeds);
  const { language } = useHeaderStore();

  return useMemo(() => {
    const map = new Map<number, BreedDisplay>();
    for (const b of breeds) {
      if (b.breed_id === 19) continue;   // "All Classes" has no head
      map.set(b.breed_id, {
        name:    language === 'fr' ? b.name_fr : language === 'es' ? b.name_es : b.name_en,
        headUrl: classHeadUrl(b.breed_id, 'male'),
      });
    }
    return (breedId: number) => map.get(breedId) ?? { name: `#${breedId}`, headUrl: null };
  }, [breeds, language]);
}
