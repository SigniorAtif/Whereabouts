"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DayList, DaySkeleton } from "@/components/app/DayList";
import { GroupChips } from "@/components/app/Shell";
import { buttonClass } from "@/components/ui/Button";
import { IconCheck, IconPerson } from "@/components/ui/icons";
import { Avatar } from "@/components/ui/Person";
import { Segmented } from "@/components/ui/Segmented";
import { Sheet } from "@/components/ui/Sheet";
import { Reveal } from "@/components/ui/Skeleton";
import { colorOf } from "@/lib/colors";
import { useApp, type Person } from "@/lib/store/context";
import { fmtDuration, freeTogether, type WeekTime, type Window } from "@/lib/timetable/status";
import { DAY_NAMES, DAYS, fmtTime, mergeSlots, parseRoom } from "@/lib/timetable/types";
import { useUi } from "@/lib/ui-context";

const FROM = 8 * 60;
const TO = 18 * 60;
const HOUR_PX = 56;
const HOURS = Array.from({ length: (TO - FROM) / 60 + 1 }, (_, i) => FROM + i * 60);
const px = (min: number) => ((Math.min(TO, Math.max(FROM, min)) - FROM) / 60) * HOUR_PX;
const span = (w: Window) => ({ top: px(w.start), height: px(w.end) - px(w.start) });

/** The day as a calendar: hours down the side, a column each. Columns share the
 *  screen until they'd get too thin to read, then the grid scrolls sideways and the
 *  hours stay put. Green bands are when nobody has class. */
function Compare({ people, day, at, together }: { people: Person[]; day: number; at: WeekTime | null; together: Window[] }) {
  const { openPerson } = useUi();
  const now = at && at.day === day && at.t >= FROM && at.t <= TO ? at.t : null;
  return (
    <div className="no-bar -mx-4 overflow-x-auto overscroll-x-contain pr-4">
      <div className="flex w-max min-w-full" style={{ height: px(TO) + 44 }}>
        <div className="sticky left-0 z-10 w-15 shrink-0 bg-canvas text-cap text-muted" aria-hidden>
          <div className="absolute inset-x-0 top-8">
            {HOURS.map((h) => (
              // An hour the "now" tag would sit on is left out.
              <span key={h} className={`absolute right-2 -translate-y-1/2 ${now !== null && Math.abs(now - h) < 22 ? "hidden" : ""}`} style={{ top: px(h) }}>
                {fmtTime(h)}
              </span>
            ))}
            {now !== null && (
              <span className="absolute right-1 -translate-y-1/2 rounded-md bg-fg px-1 font-bold text-canvas" style={{ top: px(now) }}>
                {fmtTime(now)}
              </span>
            )}
          </div>
        </div>

        <div className="relative flex flex-1 gap-1.5">
          <div className="pointer-events-none absolute inset-x-0 top-8" aria-hidden>
            {together.map((w) => (
              <span key={w.start} className="absolute inset-x-0 rounded-lg bg-free-soft" style={span(w)} />
            ))}
            {HOURS.map((h) => (
              <span key={h} className="absolute inset-x-0 h-px bg-edge" style={{ top: px(h) }} />
            ))}
            {now !== null && <span className="absolute inset-x-0 h-0.5 -translate-y-1/2 bg-fg" style={{ top: px(now) }} />}
          </div>
          {people.map((p) => {
            const slots = mergeSlots(p.slots.filter((s) => s.day === day));
            return (
              <button key={p.id} type="button" onClick={() => openPerson(p.id, day)} className="relative min-w-[5.25rem] flex-1 text-left">
                <span className="absolute inset-x-0 top-0 flex h-7 items-center justify-center gap-1.5 text-cap font-semibold">
                  <span className="size-2 shrink-0 rounded-full" style={{ background: colorOf(p) }} />
                  <span className="truncate">{p.isMe ? "You" : p.name}</span>
                </span>
                <span className="absolute inset-x-0 top-8">
                  {(!p.hasTimetable || slots.length === 0) && (
                    <span className="absolute inset-x-0 top-2 text-center text-cap text-muted">{p.hasTimetable ? "free all day" : "no timetable"}</span>
                  )}
                  {slots.map((s) => (
                    <span
                      key={`${s.start}-${s.course}`}
                      className="absolute inset-x-0 overflow-hidden rounded-lg border-y border-canvas bg-clip-padding px-2 py-1.5 text-cap text-on-fill"
                      style={{ ...span(s), background: colorOf(p) }}
                    >
                      <b className="block truncate">{s.course}</b>
                      <span className="block truncate">{parseRoom(s.room)?.code ?? s.room}</span>
                      <span className="sr-only">
                        {fmtTime(s.start)} to {fmtTime(s.end)}
                      </span>
                    </span>
                  ))}
                </span>
              </button>
            );
          })}
        </div>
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

      {weekMode === "mine" || !me ? (
        <Reveal ready={!!me} skeleton={<div className="mt-2"><DaySkeleton /></div>} className="mt-2">
          <div key={day} className="rise">
            {me?.hasTimetable ? (
              <DayList slots={me.slots} day={day} at={at} />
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
        </Reveal>
      ) : (
        <div className="rise flex flex-col gap-3">
          <GroupChips
            end={
              <button
                type="button"
                aria-label={`Choose people, ${lanes.length} of ${visible.length} shown`}
                aria-haspopup="dialog"
                onClick={() => setChoosing(true)}
                className={`flex h-11 min-w-11 shrink-0 items-center justify-center gap-1 rounded-full text-sub font-semibold ${
                  lanes.length < visible.length ? "bg-fg px-3 text-canvas" : "border border-edge-2"
                }`}
              >
                <IconPerson size={22} />
                {lanes.length < visible.length && `${lanes.length}/${visible.length}`}
              </button>
            }
          />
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
              "Choose at least two people with timetables to compare."
            )}
          </p>
          <Compare people={lanes} day={day} at={at} together={together} />
        </div>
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
