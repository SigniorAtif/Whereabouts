// Index 0 is marigold, kept for "you". Friends use 1..7. Always fills with dark text
// on top, so one set works in light and dark. No green: green means free.
export const PALETTE = ["#ffc83d", "#7cc4ff", "#ff94a3", "#dfb48c", "#c4a5ff", "#ff9f5f", "#5fd6d0", "#f59be6"] as const;

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function colorOf(p: { id: string; color: number; isMe?: boolean }): string {
  if (p.isMe) return PALETTE[0];
  const i = p.color >= 1 && p.color <= 7 ? p.color : 1 + (hash(p.id) % 7);
  return PALETTE[i];
}

// Your own classes, a hue per subject. None is green, and the yellows and browns, which
// go muddy on a dark card, are only reached by the eighth subject.
const SUBJECTS = ["#7cb8ff", "#ff8fa8", "#b99bff", "#4fd0cf", "#ff8f66", "#f58fdd", "#8f9dff", "#f2cf3f", "#d9a77c", "#ffb04d"] as const;

/** Course code to colour, the same all week. A lab ("OSL") matches its theory ("OS"). */
export function subjectColors(slots: readonly { course: string }[]): Map<string, string> {
  const codes = [...new Set(slots.map((s) => s.course))].sort();
  const theory = (c: string) => {
    const base = c.replace(/[\s-]*(\(L\)|LAB|L)$/i, "");
    return base !== c && codes.includes(base) ? base : c;
  };
  const subjects = codes.filter((c) => theory(c) === c);
  return new Map(codes.map((c) => [c, SUBJECTS[subjects.indexOf(theory(c)) % SUBJECTS.length]]));
}
