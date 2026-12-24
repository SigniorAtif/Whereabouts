"use client";

import { useState } from "react";
import { DayList } from "@/components/app/DayList";
import { Button, ErrorText } from "@/components/ui/Button";
import { IconMap } from "@/components/ui/icons";
import { Avatar, Handle } from "@/components/ui/Person";
import { Segmented } from "@/components/ui/Segmented";
import { Sheet } from "@/components/ui/Sheet";
import { locate } from "@/campus/rooms";
import { colorOf } from "@/lib/colors";
import { statusText } from "@/lib/status-text";
import { useApp, type Person } from "@/lib/store/context";
import { DAYS } from "@/lib/timetable/types";
import { useUi } from "@/lib/ui-context";
import { useAction } from "@/lib/use-action";

function Body({ person, startDay }: { person: Person; startDay: number | null }) {
  const { at, statusOf, store, reload } = useApp();
  const { showOnMap, closePerson } = useUi();
  const [picked, setDay] = useState(startDay);
  const [confirm, setConfirm] = useState(false);
  const { busy, error, run } = useAction();
  const status = statusOf(person);
  const { head, sub } = statusText(status);
  const day = picked ?? (at && at.day < 6 ? at.day : 0);
  const onMap = status.kind === "class" && !!locate(status.slot.room)?.onMap;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-body font-semibold">{head}</p>
        <p className="text-sub text-muted">{sub}</p>
      </div>
      {onMap && (
        <Button onClick={() => showOnMap(person.id)}>
          <IconMap size={20} /> Show on map
        </Button>
      )}
      {person.hasTimetable && (
        <div className="flex flex-col gap-3">
          <Segmented
            label="Day"
            value={day}
            onChange={setDay}
            options={DAYS.slice(0, 6).map((d, i) => ({ value: i, label: d, dot: at?.day === i }))}
          />
          <DayList slots={person.slots} day={day} at={at} color={colorOf(person)} tint={person.isMe ? undefined : "var(--friend-tint)"} />
        </div>
      )}
      {!person.isMe &&
        (confirm ? (
          <div className="flex flex-col gap-3">
            <p className="text-sub text-muted">You&apos;ll stop seeing each other&apos;s timetables. Adding them back needs a new request.</p>
            <div className="flex gap-2">
              <Button kind="quiet" className="flex-1" onClick={() => setConfirm(false)}>
                Keep
              </Button>
              <Button
                kind="danger"
                className="flex-1"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    await store.removeFriend(person.id);
                    closePerson();
                    await reload();
                  })
                }
              >
                {busy ? "Removing…" : "Remove"}
              </Button>
            </div>
          </div>
        ) : (
          <Button kind="bare" onClick={() => setConfirm(true)}>
            Remove friend
          </Button>
        ))}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

/** Tap anyone, anywhere: what they're doing, their day, and the way to the map. */
export function PersonSheet() {
  const { people } = useApp();
  const { sheet, closePerson } = useUi();
  const found = sheet ? people.find((p) => p.id === sheet.id) : undefined;
  // Holds the last person while the sheet slides away.
  const [last, setLast] = useState<{ person: Person; day: number | null; key: number } | null>(null);
  const [seen, setSeen] = useState(sheet);
  if (sheet !== seen) {
    setSeen(sheet);
    if (sheet && found) setLast({ person: found, day: sheet.day, key: (last?.key ?? 0) + 1 });
  }
  const person = found ?? last?.person;
  return (
    <Sheet
      open={!!found}
      onClose={closePerson}
      title={
        person && (
          <span className="flex items-center gap-3">
            <Avatar person={person} size={48} />
            <Handle name={person.name} tag={person.tag} className="truncate" />
          </span>
        )
      }
    >
      {person && last && <Body key={last.key} person={person} startDay={last.day} />}
    </Sheet>
  );
}
