
// TODO(10Oct2026, class heads): Head_<id>-64.png is named breed_id * 10 + (female ? 1 : 0), not the look's id
//   (parseLookId) - the two only match for breeds 1-12, so Roublard, Zobal, Steamer, Eliotrope, Huppermage,
//   Ouginak and Forgelance heads fail to load. Crown's fork has the fix: the_13th/crown/src/kk/.../breedUtils.ts headId().
export function parseLookId(look: string | null | undefined): string | null {
  if (!look) return null;
  const match = look.match(/\|(\d+)\|/);
  return match ? match[1] : null;
}

export function headFilename(look: string | null | undefined): string | null {
  const id = parseLookId(look);
  return id ? `Head_${id}-64.png` : null;
}