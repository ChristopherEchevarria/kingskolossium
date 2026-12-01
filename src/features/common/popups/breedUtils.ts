/***
 * Path: /kingskolossium/src/features/common/popups/breedUtils.ts
 * Created by: Christopher Echevarria
 * Date of creation: 07May2026
 * Purpose and Description: Helpers for class (breed) look strings and class head images.
 * Updated: 01Dec2026 - class head images are now built from breed_id + gender (classHeadUrl).
 *   The head files are named Head_{breed_id}{0 male | 1 female}-64.png (Head_80 = Yopuka,
 *   Head_171 = female Hipermago, Head_200 = Forjalanza). The skin number inside male_look /
 *   female_look only matches that for the 12 original classes; for Tymador, Zobal, Steamer,
 *   Selotrop, Hipermago, Uginak and Forjalanza it does not (e.g. 3285 for Hipermago), which
 *   gave a 404 image. headFilename(look) was removed for that reason.
 ***/

import { API_BASE_URL } from '../../../api/client';

export type HeadGender = 'male' | 'female';

/** First number of a look string: '{1|3285||53}' -> '3285' (the skin number, NOT the head image number). */
export function parseLookId(look: string | null | undefined): string | null {
  if (!look) return null;
  const match = look.match(/\|(\d+)\|/);
  return match ? match[1] : null;
}

/** 'Head_170-64.png' for a male Hipermago (breed 17); null for "All Classes" (19) or no breed. */
export function classHeadFilename(breedId: number | null | undefined, gender: HeadGender = 'male'): string | null {
  if (!breedId || breedId === 19) return null;
  return `Head_${breedId}${gender === 'female' ? 1 : 0}-64.png`;
}

/** Full URL of a class head image served by the API (/api/assets/classes/...). */
export function classHeadUrl(breedId: number | null | undefined, gender: HeadGender = 'male'): string | null {
  const file = classHeadFilename(breedId, gender);
  return file ? `${API_BASE_URL}/api/assets/classes/${file}?size=2x` : null;
}
