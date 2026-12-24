"use client";

import { useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { IconClose, IconNow } from "@/components/ui/icons";
import { Segmented } from "@/components/ui/Segmented";
import { Sheet } from "@/components/ui/Sheet";
import { useApp } from "@/lib/store/context";
import { DAY_NAMES, DAYS, fmtTime } from "@/lib/timetable/types";

const FROM = 8 * 60;
const TO = 18 * 60;
const clamp = (t: number) => Math.min(TO, Math.max(FROM, t));

/** The time being shown. Tap it to look at another moment: who's free at 2 on Thursday. */
export function TimeControl() {
  const { at, scrubbed, scrubTo } = useApp();
  const [open, setOpen] = useState(false);
  if (!at) return <span className="skel block !rounded-full" style={{ width: "7.5rem", height: "2.75rem" }} />;
  const t = clamp(at.t);
  const pct = ((t - FROM) / (TO - FROM)) * 100;
  return (
    <>
      <div className={`flex items-center rounded-full text-sub font-semibold ${scrubbed ? "bg-accent text-on-fill" : "bg-sunken"}`}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Showing ${DAY_NAMES[at.day]} ${fmtTime(at.t)}. Change the time`}
          className={`flex h-11 items-center gap-1.5 pl-3 ${scrubbed ? "pr-1" : "pr-4"}`}
        >
          <IconNow size={20} />
          {DAYS[at.day]} {fmtTime(at.t)}
        </button>
        {scrubbed && (
          <button type="button" aria-label="Back to now" onClick={() => scrubTo(null)} className="grid size-11 place-items-center">
            <IconClose size={18} />
          </button>
        )}
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} clear title={`${DAY_NAMES[at.day]}, ${fmtTime(at.t)}`}>
        <div className="flex flex-col gap-3">
          <Segmented
            label="Day"
            value={at.day}
            onChange={(day) => scrubTo({ day, t })}
            options={DAYS.slice(0, 6).map((d, i) => ({ value: i, label: d }))}
          />
          <div>
            <input
              type="range"
              className="time-range"
              style={{ "--pct": `${pct}%` } as CSSProperties}
              min={FROM}
              max={TO}
              step={10}
              value={t}
              aria-label="Time of day"
              aria-valuetext={fmtTime(t)}
              onChange={(e) => scrubTo({ day: at.day, t: Number(e.target.value) })}
            />
            <div className="flex justify-between text-cap text-muted">
              <span>08:00</span>
              <span>13:00</span>
              <span>18:00</span>
            </div>
          </div>
          <Button
            kind="quiet"
            disabled={!scrubbed}
            onClick={() => {
              scrubTo(null);
              setOpen(false);
            }}
          >
            Back to now
          </Button>
        </div>
      </Sheet>
    </>
  );
}
