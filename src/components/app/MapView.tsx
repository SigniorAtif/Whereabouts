"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import FloorPlan from "@/components/campus/FloorPlan";
import { GroupChips } from "@/components/app/Shell";
import { Button } from "@/components/ui/Button";
import { PersonRow, SectionTitle } from "@/components/ui/Person";
import { Segmented } from "@/components/ui/Segmented";
import { PlanSkeleton } from "@/components/campus/PlanSkeleton";
import { Reveal, SkeletonRows } from "@/components/ui/Skeleton";
import { FLOORS, floorName, floorShort } from "@/campus/shape";
import { colorOf } from "@/lib/colors";
import { usePlacements, type Placement } from "@/lib/placements";
import { roomShort, statusText } from "@/lib/status-text";
import { useApp } from "@/lib/store/context";
import { fmtTime } from "@/lib/timetable/types";
import { useUi } from "@/lib/ui-context";
import { useMedia } from "@/lib/use-media";

const Campus3D = dynamic(() => import("@/components/campus/Campus3D"), { ssr: false, loading: () => <PlanSkeleton /> });

type Floor = number | "all";

function MapRow({ pl, picked, onPick }: { pl: Placement; picked: boolean; onPick: () => void }) {
  const { openPerson } = useUi();
  if (pl.status.kind !== "class" || !pl.loc) return null;
  const until = `till ${fmtTime(pl.status.until)}`;
  return (
    <div className={picked ? "-mx-2 rounded-2xl px-2" : ""} style={picked ? { background: `color-mix(in oklab, ${colorOf(pl.person)} 30%, var(--surface))` } : undefined}>
      <PersonRow
        person={pl.person}
        sub={picked ? `${pl.status.slot.course}, ${until}` : `${pl.status.slot.course} on ${pl.loc.floor === 0 ? "the ground floor" : floorName(pl.loc.floor).toLowerCase()}`}
        onClick={picked ? undefined : onPick}
        end={
          <>
            <b>{pl.loc.code}</b>
            {picked && (
              <Button className="min-h-11 px-4 text-sub" onClick={() => openPerson(pl.person.id)}>
                Their day
              </Button>
            )}
          </>
        }
      />
    </div>
  );
}

export default function MapView() {
  const desktop = useMedia("(min-width: 900px)");
  const dark = useMedia("(prefers-color-scheme: dark)");
  const { data } = useApp();
  const { openPerson, mapFocus } = useUi();
  const placements = usePlacements();
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [floor, setFloor] = useState<Floor>("all");
  // Desktop: whether the 3D camera has landed on the chosen floor.
  const [landed, setLanded] = useState(false);

  const mapped = useMemo(() => placements.filter((p) => p.loc?.onMap), [placements]);
  const elsewhere = placements.filter((p) => !p.loc?.onMap);
  const countOn = (f: Floor) => (f === "all" ? mapped.length : mapped.filter((p) => p.loc!.floor === f).length);

  const goto = (f: Floor) => {
    if (f !== floor) setLanded(false);
    setFloor(f);
  };
  const pick = (p: Placement) => {
    setPickedId(p.person.id);
    goto(p.loc!.floor);
  };

  // "Show on map" from a person's sheet: open their floor and fly to them.
  const [seenFocus, setSeenFocus] = useState<typeof mapFocus>(null);
  if (mapFocus && mapFocus !== seenFocus) {
    setSeenFocus(mapFocus);
    const p = mapped.find((x) => x.person.id === mapFocus.id);
    if (p) pick(p);
  }

  // Follows the time control: someone who has left class is no longer picked.
  const picked = mapped.find((p) => p.person.id === pickedId) ?? null;
  const shown = mapped
    .filter((p) => floor === "all" || p.loc!.floor === floor)
    .sort((a, b) => Number(b === picked) - Number(a === picked));

  const plan = (
    <FloorPlan
      className="absolute inset-0"
      floor={floor}
      placements={placements}
      focusId={picked && (floor === "all" || picked.loc!.floor === floor) ? picked.person.id : null}
      onPick={pick}
    />
  );

  const list = (
    <>
      <Segmented<Floor>
        label="Floor"
        value={floor}
        onChange={(f) => {
          goto(f);
          setPickedId(null);
        }}
        options={(["all", ...FLOORS] as const).map((f) => {
          const n = countOn(f);
          return {
            value: f,
            aria: `${f === "all" ? "All floors" : floorName(f)}, ${n} here`,
            label: (
              <>
                {f === "all" ? "All" : floorShort(f)}
                {n > 0 && <span className="text-cap font-normal opacity-75">{n}</span>}
              </>
            ),
          };
        })}
      />
      <GroupChips />
      <Reveal ready={!!data.me} skeleton={<SkeletonRows n={3} />}>
        {shown.length === 0 && (
          <p className="py-3 text-sub text-muted">
            {floor === "all" ? "Nobody is in class on Campus 25" : `Nobody is on ${floor === 0 ? "the ground floor" : floorName(floor).toLowerCase()}`} at this time.
          </p>
        )}
        {shown.map((p) => (
          <MapRow key={p.person.id} pl={p} picked={p === picked} onPick={() => pick(p)} />
        ))}
      </Reveal>
      {floor === "all" && elsewhere.length > 0 && (
        <section>
          <SectionTitle>Not on the map</SectionTitle>
          {elsewhere.map((p) => (
            <PersonRow
              key={p.person.id}
              person={p.person}
              sub={p.status.kind === "class" ? `${p.status.slot.course} in ${roomShort(p.status.slot.room)}` : statusText(p.status).head}
              onClick={() => openPerson(p.person.id)}
            />
          ))}
        </section>
      )}
      <p className="text-cap text-muted">Rooms are from the 2nd floor sign, and other floors are assumed to match. Block C isn&apos;t mapped yet.</p>
    </>
  );

  if (desktop) {
    const sel = floor === "all" ? null : floor;
    return (
      <div className="grid h-[calc(100dvh-6rem)] grid-cols-[1fr_340px] gap-5">
        <div className="relative overflow-hidden rounded-3xl bg-surface">
          <Campus3D
            key={dark ? "dark" : "light"}
            className="fade-in absolute inset-0"
            placements={placements}
            interactive
            selectedFloor={sel}
            onSelectFloor={goto}
            onSettled={(f) => setLanded(f !== null)}
          />
          {sel !== null && <div className={`absolute inset-0 bg-surface transition-opacity duration-300 ${landed ? "" : "pointer-events-none opacity-0"}`}>{plan}</div>}
        </div>
        <aside className="flex min-h-0 flex-col gap-4 overflow-y-auto px-2 pb-2">{list}</aside>
      </div>
    );
  }

  // Phone: the plan stays put on top, the people scroll under it.
  return (
    <div className="flex flex-col gap-3">
      <div className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-10 -mx-4 bg-canvas px-4 pb-1">
        <div className="relative h-[min(82vw,42dvh)] overflow-hidden rounded-3xl bg-surface">{plan}</div>
      </div>
      {list}
    </div>
  );
}
