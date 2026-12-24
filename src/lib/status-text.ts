import { locate } from "@/campus/rooms";
import { floorName } from "@/campus/shape";
import type { Status } from "./timetable/status";
import { fmtTime } from "./timetable/types";

/** Just the code: "A214", or "C8 A214" on another campus. */
export function roomShort(room: string | undefined) {
  const loc = locate(room);
  if (!loc) return room ?? "no room given";
  return loc.campus && loc.campus !== "25" ? `C${loc.campus} ${loc.code}` : loc.code;
}

/** "A214, floor 2", for when you have to walk there. */
export function roomText(room: string | undefined) {
  const loc = locate(room);
  return loc ? `${roomShort(room)}, ${loc.floor === 0 ? "ground floor" : floorName(loc.floor).toLowerCase()}` : roomShort(room);
}

/** One status as a headline plus a supporting line. */
export function statusText(s: Status): { head: string; sub: string } {
  switch (s.kind) {
    case "class":
      return { head: `${s.slot.course} in ${roomShort(s.slot.room)}`, sub: `Until ${fmtTime(s.until)}` };
    case "free":
      return { head: `Free until ${fmtTime(s.until)}`, sub: `Then ${s.next.course} in ${roomText(s.next.room)}` };
    case "before":
      return { head: `First class at ${fmtTime(s.next.start)}`, sub: `${s.next.course} in ${roomText(s.next.room)}` };
    case "done":
      return { head: "Done for today", sub: `Last class ended at ${fmtTime(s.last.end)}` };
    case "off":
      return { head: "No classes today", sub: "Free all day" };
    default:
      return { head: "No timetable yet", sub: "Hasn't added one" };
  }
}
