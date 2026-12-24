// Index 0 is marigold, kept for "you". Friends use 1..7. Always fills with dark text
// on top, so one set works in light and dark. No green: green means free.
export const PALETTE = ["#ffc83d", "#7cc4ff", "#ff94a3", "#dfb48c", "#c4a5ff", "#ff9f5f", "#5fd6d0", "#f59be6"] as const;

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function colorOf(p: { id: string; color: number; isMe?: boolean }): string {
  if (p.isMe) return PALETTE[0];
  const i = p.color >= 1 && p.color <= 7 ? p.color : 1 + (hash(p.id) % 7);
  return PALETTE[i];
}
