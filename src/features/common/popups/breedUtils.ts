
export function parseLookId(look: string | null | undefined): string | null {
  if (!look) return null;
  const match = look.match(/\|(\d+)\|/);
  return match ? match[1] : null;
}

export function headFilename(look: string | null | undefined): string | null {
  const id = parseLookId(look);
  return id ? `Head_${id}-64.png` : null;
}