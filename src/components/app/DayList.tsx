import type { CSSProperties } from "react";
import { subjectColors } from "@/lib/colors";
import { roomText } from "@/lib/status-text";
import { fmtDuration, type WeekTime } from "@/lib/timetable/status";
import { DAY_NAMES, fmtTime, mergeSlots, type Slot } from "@/lib/timetable/types";

/** One person's day top to bottom: classes with rooms, and the gaps between them.
 *  With no `color` it's your own day, a hue per subject. */
export function DayList({ slots, day, at, color }: { slots: readonly Slot[]; day: number; at: WeekTime | null; color?: string }) {
  const list = mergeSlots(slots.filter((s) => s.day === day));
  if (list.length === 0) return <p className="rounded-2xl bg-free-soft px-4 py-4 font-semibold text-free-fg">Nothing on {DAY_NAMES[day]}. Free all day.</p>;
  const subjects = color ? null : subjectColors(slots);
  const t = at?.day === day ? at.t : null;
  // Once the last class is over nothing is left to pick out, so nothing is faded.
  const over = t !== null && t >= list[list.length - 1].end;
  return (
    <ol className="flex flex-col gap-1.5">
      {list.flatMap((s, i) => {
        const prev = list[i - 1];
        const on = t !== null && t >= s.start && t < s.end;
        const past = t !== null && !over && t >= s.end;
        const gap = prev && s.start > prev.end;
        const inGap = gap && t !== null && t >= prev.end && t < s.start;
        const mine = subjects?.get(s.course);
        const style = on
          ? { background: color ?? mine?.hue }
          : mine
            ? ({ "--hue": mine.hue, "--hue-dark": mine.dark } as CSSProperties)
            : { background: `color-mix(in oklab, ${color} var(--friend-tint), var(--surface))` };
        return [
          gap && (
            <li key={`gap${s.start}`} className="flex items-center gap-3 py-1 text-sub font-semibold text-free-fg">
              <span className="w-12 shrink-0" />
              <span className={`flex-1 rounded-xl px-4 py-2 ${inGap ? "bg-free text-on-fill" : "bg-free-soft"}`}>
                Free for {fmtDuration(s.start - prev.end)}
                {inGap && `, ${fmtDuration(s.start - t)} left`}
              </span>
            </li>
          ),
          <li key={s.start} className={`flex gap-3 ${past ? "opacity-55" : ""}`}>
            <span className="w-12 shrink-0 pt-3 text-sub leading-5">
              <b className="block">{fmtTime(s.start)}</b>
              <span className="text-muted">{fmtTime(s.end)}</span>
            </span>
            <span
              className={`min-w-0 flex-1 rounded-2xl px-4 py-3 ${on ? "text-on-fill" : mine ? "my-class" : ""}`}
              style={style}
            >
              <span className="flex items-baseline justify-between gap-3">
                <b className="truncate">{s.course}</b>
                {on && <span className="shrink-0 text-sub font-semibold">{fmtDuration(s.end - t)} left</span>}
              </span>
              {s.courseName && <span className="block truncate text-sub">{s.courseName}</span>}
              <span className={`block text-sub ${on ? "" : mine ? "text-muted dark:text-fg/85" : "text-muted"}`}>{roomText(s.room)}</span>
            </span>
          </li>,
        ];
      })}
    </ol>
  );
}
