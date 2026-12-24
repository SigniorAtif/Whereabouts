// The last snapshot, kept in this browser so the app opens straight away and
// still works with no signal. Cleared on sign-out.
import { TimetableSchema } from "../timetable/types";
import type { Snapshot } from "./types";

const KEY = "wijg:snapshot:v1";

export function readSaved(): Snapshot | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Snapshot;
    if (!s.me || !Array.isArray(s.friends) || !Array.isArray(s.groups) || !Array.isArray(s.requests)) return null;
    const tt = (t: unknown) => TimetableSchema.safeParse(t).data ?? null;
    return { ...s, timetable: tt(s.timetable), friends: s.friends.map((f) => ({ ...f, timetable: tt(f.timetable) })) };
  } catch {
    return null;
  }
}

export function writeSaved(s: Snapshot) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // Storage full or blocked: the app still works, just not offline.
  }
}

export function clearSaved() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}
