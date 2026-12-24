"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DayList } from "@/components/app/DayList";
import { GroupChips } from "@/components/app/Shell";
import { buttonClass } from "@/components/ui/Button";
import { IconCheck } from "@/components/ui/icons";
import { Avatar } from "@/components/ui/Person";
import { Segmented } from "@/components/ui/Segmented";
import { Sheet } from "@/components/ui/Sheet";
import { SkeletonRows } from "@/components/ui/Skeleton";
import { colorOf } from "@/lib/colors";
import { useApp, type Person } from "@/lib/store/context";
import { fmtDuration, freeTogether, type WeekTime, type Window } from "@/lib/timetable/status";
import { DAY_NAMES, DAYS, fmtTime, mergeSlots } from "@/lib/timetable/types";
import { useUi } from "@/lib/ui-context";

const FROM = 8 * 60;
const TO = 18 * 60;
const pct = (min: number) => ((Math.min(TO, Math.max(FROM, min)) - FROM) / (TO - FROM)) * 100;
const span = (w: Window) => ({ left: `${pct(w.start)}%`, width: `${pct(w.end) - pct(w.start)}%` });

/** Everyone's day on one time axis, a row each, so it fits a phone without scrolling
 *  sideways. Green columns are when nobody has class. */
function Compare({ people, day, at, together }: { people: Person[]; day: number; at: WeekTime | null; together: Window[] }) {
  const { openPerson } = useUi();
  return (
    <div className="rounded-3xl bg-surface px-3 pt-3 pb-2">
      <div className="relative h-5 text-cap text-muted" aria-hidden>
        {[8, 10, 12, 14, 16, 18].map((h) => (
          <span key={h} className={`absolute ${h === 8 ? "" : h === 18 ? "-translate-x-full" : "-translate-x-1/2"}`} style={{ left: `${pct(h * 60)}%` }}>
            {h}
          </span>
        ))}
      </div>
      <div className="relative">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {[10, 12, 14, 16].map((h) => (
            <span key={h} className="absolute inset-y-0 w-px bg-edge" style={{ left: `${pct(h * 60)}%` }} />
          ))}
          {together.map((w) => (
            <span key={w.start} className="absolute inset-y-0 rounded-lg bg-free-soft" style={span(w)} />
          ))}
          {at && at.day === day && at.t > FROM && at.t < TO && (
            <span className="absolute inset-y-0 w-0.5 -translate-x-1/2 rounded bg-fg" style={{ left: `${pct(at.t)}%` }} />
          )}
        </div>
        {people.map((p) => {
          const slots = mergeSlots(p.slots.filter((s) => s.day === day));
          return (
            <button key={p.id} type="button" onClick={() => openPerson(p.id, day)} className="relative block w-full py-1.5 text-left">
              <span className="block text-cap font-semibold">
                {p.isMe ? "You" : p.name}
                {(!p.hasTimetable || slots.length === 0) && (
                  <span className="font-normal text-muted"> {p.hasTimetable ? "free all day" : "no timetable"}</span>
                )}
              </span>
              <span className="relative mt-0.5 block h-8">
                {slots.map((s) => (
                  <span
                    key={s.start}
                    className="@container absolute inset-y-0 overflow-hidden rounded-lg border border-surface text-on-fill"
                    style={{ ...span(s), background: colorOf(p) }}
                  >
                    <span className="hidden h-full items-center justify-center truncate text-[0.6875rem] font-bold @min-[1.9rem]:flex">
                      {s.course.length > 4 ? <span className="hidden @min-[2.8rem]:inline">{s.course}</span> : s.course}
                    </span>
                    <span className="sr-only">
                      {s.course}, {fmtTime(s.start)} to {fmtTime(s.end)}
                    </span>
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function WeekView() {
  const { at, visible, people } = useApp();
  const { weekMode, setWeekMode } = useUi();
  const [picked, setDay] = useState<number | null>(null);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [choosing, setChoosing] = useState(false);

  const me = people.find((p) => p.isMe);
  // Opens on today (Monday on a Sunday) until a day is picked.
  const day = picked ?? (at && at.day < 6 ? at.day : 0);
  const lanes = useMemo(() => visible.filter((p) => !hidden.has(p.id)), [visible, hidden]);
  const together = useMemo(() => {
    const tt = lanes.filter((p) => p.hasTimetable);
    return tt.length > 1 ? freeTogether(tt.map((p) => p.slots), day, FROM, TO, 30) : [];
  }, [lanes, day]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-3 md:max-w-4xl">
      <Segmented
        label="View"
        value={weekMode}
        onChange={setWeekMode}
        options={[
          { value: "mine", label: "My classes" },
          { value: "compare", label: "With friends" },
        ]}
      />
      <Segmented
        label="Day"
        value={day}
        onChange={setDay}
        options={DAYS.slice(0, 6).map((d, i) => ({ value: i, label: d, dot: at?.day === i }))}
      />

      {!me ? (
        <SkeletonRows n={5} />
      ) : weekMode === "mine" ? (
        <div className="mt-2">
          {me.hasTimetable ? (
            <DayList slots={me.slots} day={day} at={at} color={colorOf(me)} />
          ) : (
            <div className="rounded-3xl bg-surface p-5">
              <h2 className="text-title font-bold">No timetable yet</h2>
              <p className="mt-1 mb-4 text-sub text-muted">Bring it in from Kaya or a screenshot.</p>
              <Link href="/app/me" className={buttonClass()}>
                Import it
              </Link>
            </div>
          )}
        </div>
      ) : (
        <>
          <GroupChips>
            <button type="button" onClick={() => setChoosing(true)} className="min-h-11 shrink-0 rounded-full border border-edge-2 px-4 text-sub font-semibold">
              {lanes.length < visible.length ? `${lanes.length} of ${visible.length} people` : "Choose people"}
            </button>
          </GroupChips>
          <p className="text-sub" aria-live="polite">
            {together.length > 0 ? (
              <>
                Everyone is free{" "}
                {together.map((w, i) => (
                  <span key={w.start}>
                    {i > 0 && (i === together.length - 1 ? " and " : ", ")}
                    <b className="whitespace-nowrap text-free-fg">
                      {fmtTime(w.start)} to {fmtTime(w.end)}
                    </b>
                  </span>
                ))}
                {together.length === 1 && ` (${fmtDuration(together[0].end - together[0].start)})`}.
              </>
            ) : lanes.filter((p) => p.hasTimetable).length > 1 ? (
              `No time on ${DAY_NAMES[day]} when everyone is free. Try fewer people.`
            ) : (
              "Pick at least two people with timetables to compare."
            )}
          </p>
          <Compare people={lanes} day={day} at={at} together={together} />
        </>
      )}

      <Sheet open={choosing} onClose={() => setChoosing(false)} title="Who to compare">
        {visible.map((p) => {
          const on = !hidden.has(p.id);
          return (
            <button
              key={p.id}
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() =>
                setHidden((h) => {
                  const n = new Set(h);
                  if (on) n.add(p.id);
                  else n.delete(p.id);
                  return n;
                })
              }
              className="flex min-h-14 w-full items-center gap-3 text-left"
            >
              <Avatar person={p} size={40} />
              <span className="flex-1 truncate font-semibold">{p.isMe ? "You" : p.name}</span>
              <span className={`grid size-7 place-items-center rounded-full ${on ? "bg-fg text-canvas" : "border-2 border-edge-2"}`}>{on && <IconCheck size={18} />}</span>
            </button>
          );
        })}
      </Sheet>
    </div>
  );
}
