// Index 0 is marigold, kept for "you". Friends use 1..7. Always fills with dark text
// on top, so one set works in light and dark. No green: green means free.
export const PALETTE = ["#ffc83d", "#7cc4ff", "#ff94a3", "#dfb48c", "#c4a5ff", "#ff9f5f", "#5fd6d0", "#f59be6"] as const;

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function colorOf(p: { id: string; color: number; isMe?: boolean }): string {
  if (p.isMe) return PALETTE[0];
  const i = p.color >= 1 && p.color <= 7 ? p.color : 1 + (hash(p.id) % 7);
  return PALETTE[i];
}

export interface SubjectColor {
  /** The class on now, in either theme. Light mode's other cards are a tint of it. */
  hue: string;
  /** The other cards in dark mode, where a tint of the hue goes grey or brown. */
  dark: string;
}

// Your own classes, a colour per subject. None is green.
const SUBJECTS: readonly SubjectColor[] = [
  { hue: "#7cb8ff", dark: "oklch(0.4 0.095 253)" },
  { hue: "#ffb04d", dark: "oklch(0.43 0.1 58)" },
  { hue: "#c3a0ff", dark: "oklch(0.4 0.095 300)" },
  { hue: "#ff8f9f", dark: "oklch(0.4 0.095 10)" },
  { hue: "#4fd0cf", dark: "oklch(0.4 0.08 196)" },
  { hue: "#f2cf3f", dark: "oklch(0.44 0.09 90)" },
  { hue: "#f58fdd", dark: "oklch(0.4 0.095 335)" },
  { hue: "#d9a77c", dark: "oklch(0.42 0.06 48)" },
  { hue: "#8f9dff", dark: "oklch(0.4 0.095 277)" },
  { hue: "#ff8a5c", dark: "oklch(0.42 0.11 33)" },
];

/** Course code to colour, the same all week. A lab ("OSL") matches its theory ("OS"). */
export function subjectColors(slots: readonly { course: string }[]): Map<string, SubjectColor> {
  const codes = [...new Set(slots.map((s) => s.course))].sort();
  const theory = (c: string) => {
    const base = c.replace(/[\s-]*(\(L\)|LAB|L)$/i, "");
    return base !== c && codes.includes(base) ? base : c;
  };
  const subjects = codes.filter((c) => theory(c) === c);
  return new Map(codes.map((c) => [c, SUBJECTS[subjects.indexOf(theory(c)) % SUBJECTS.length]]));
}
