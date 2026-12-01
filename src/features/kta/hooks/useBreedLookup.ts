/***
 * Path: /kingskolossium/src/features/kta/hooks/useBreedLookup.ts
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: breed_id -> { name in the site language, class head image URL }.
 *   Uses the breeds already loaded into buildStore by useReferenceData, so no extra request.
 ***/

import { useMemo } from 'react';
import { useBuildStore }   from '../../build/stores/buildStore';
import { useHeaderStore }  from '../../header/stores/headerStore';
import { headFilename }    from '../../common/popups/breedUtils';
import { API_BASE_URL }    from '../../../api/client';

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
      const file = headFilename(b.male_look);
      map.set(b.breed_id, {
        name:    language === 'fr' ? b.name_fr : language === 'es' ? b.name_es : b.name_en,
        headUrl: file ? `${API_BASE_URL}/api/assets/classes/${file}?size=2x` : null,
      });
    }
    return (breedId: number) => map.get(breedId) ?? { name: `#${breedId}`, headUrl: null };
  }, [breeds, language]);
}
