"use client";

import Link from "next/link";
import { useMemo } from "react";
import { InstallCard } from "@/components/app/Install";
import { GroupChips } from "@/components/app/Shell";
import { buttonClass } from "@/components/ui/Button";
import { IconChevron } from "@/components/ui/icons";
import { Handle, PersonRow, SectionTitle } from "@/components/ui/Person";
import { Fill, Reveal, SkeletonRows } from "@/components/ui/Skeleton";
import { usePlacements, type Placement } from "@/lib/placements";
import { roomShort, roomText } from "@/lib/status-text";
import { useApp } from "@/lib/store/context";
import { fmtDuration, freeTogether, type Status } from "@/lib/timetable/status";
import { fmtTime } from "@/lib/timetable/types";
import { useUi } from "@/lib/ui-context";

/** What a friend's row says: one line, and how long it stays true. */
function rowText(s: Status, t: number): { sub: string; end: string | null } {
  switch (s.kind) {
    case "free":
      return { sub: `Then ${s.next.course} in ${roomShort(s.next.room)}`, end: fmtDuration(s.until - t) };
    case "class":
      return { sub: `${s.slot.course} in ${roomText(s.slot.room)}`, end: `till ${fmtTime(s.until)}` };
    case "before":
      return { sub: `${s.next.course} in ${roomShort(s.next.room)}`, end: `from ${fmtTime(s.next.start)}` };
    case "done":
      return { sub: `Done since ${fmtTime(s.last.end)}`, end: null };
    case "off":
      return { sub: "No classes today", end: null };
    default:
      return { sub: "Hasn't added a timetable", end: null };
  }
}

function Section({ title, items, t }: { title: string; items: Placement[]; t: number }) {
  const { openPerson } = useUi();
  if (items.length === 0) return null;
  return (
    <section>
      <SectionTitle>
        {title} <span className="font-normal text-muted">{items.length}</span>
      </SectionTitle>
      {items.map(({ person, status }) => {
        const { sub, end } = rowText(status, t);
        return (
          <PersonRow
            key={person.id}
            person={person}
            sub={sub}
            onClick={() => openPerson(person.id)}
            end={
              end && (
                <span
                  className={`shrink-0 text-sub font-semibold ${status.kind === "free" ? "rounded-full bg-free-soft px-3 py-1 text-free-fg" : "text-muted"}`}
                >
                  {end}
                </span>
              )
            }
          />
        );
      })}
    </section>
  );
}

/** You, in one glance. Green when you're free, dark while you're in class. */
function Hero({ status, t, onOpen }: { status: Status | null; t: number; onOpen: () => void }) {
  let label = "You";
  let head = "";
  let sub = "";
  let tone = "bg-surface border border-edge";
  let progress: number | null = null;
  switch (status?.kind) {
    case "class":
      label = `In class, ${fmtDuration(status.until - t)} left`;
      head = `${status.slot.course} in ${roomShort(status.slot.room)}`;
      sub = status.next ? `Then ${status.next.course} at ${fmtTime(status.next.start)} in ${roomShort(status.next.room)}` : `Last class, done at ${fmtTime(status.until)}`;
      tone = "bg-fg text-canvas";
      progress = (t - status.slot.start) / (status.until - status.slot.start);
      break;
    case "free":
      label = `You're free for ${fmtDuration(status.until - t)}`;
      head = `Until ${fmtTime(status.until)}`;
      sub = `Then ${status.next.course} in ${roomText(status.next.room)}`;
      tone = "bg-free text-on-fill";
      progress = (t - status.since) / (status.until - status.since);
      break;
    case "before":
      label = `First class at ${fmtTime(status.next.start)}`;
      head = `${status.next.course} in ${roomShort(status.next.room)}`;
      sub = `Starts in ${fmtDuration(status.next.start - t)}`;
      break;
    case "done":
      label = "You're free";
      head = "Done for today";
      sub = `Last class ended at ${fmtTime(status.last.end)}`;
      tone = "bg-free text-on-fill";
      break;
    case "off":
      label = "You're free";
      head = "No classes today";
      sub = "Nothing on your timetable";
      tone = "bg-free text-on-fill";
      break;
  }
  const ready = !!status;
  return (
    <button type="button" onClick={onOpen} disabled={!ready} className={`block w-full rounded-3xl p-5 text-left transition-[transform,background-color,color] duration-300 active:scale-[0.99] ${tone}`}>
      <span className="block text-sub font-semibold">
        <Fill ready={ready} w="9rem">{label}</Fill>
      </span>
      <span className="mt-1 block text-hero font-extrabold tracking-[-0.02em]">
        <Fill ready={ready} w="13rem">{head}</Fill>
      </span>
      <span className="mt-1 block text-sub">
        <Fill ready={ready} w="11rem">{sub}</Fill>
      </span>
      {progress !== null && (
        <span className="mt-4 block h-1.5 overflow-hidden rounded-full bg-current/20">
          <span className="block h-full origin-left rounded-full bg-current" style={{ transform: `scaleX(${progress})` }} />
        </span>
      )}
    </button>
  );
}

export default function NowView() {
  const { at, data, visible, groupId } = useApp();
  const { openPerson, setWeekMode } = useUi();
  const placements = usePlacements();
  const me = placements.find((p) => p.person.isMe);
  const friends = placements.filter((p) => !p.person.isMe);
  const ready = !!me && !!at;

  const of = (...kinds: Status["kind"][]) => friends.filter((p) => kinds.includes(p.status.kind));
  // Longest free first: they're the ones worth walking to.
  const free = of("free").sort((a, b) => (b.status.kind === "free" ? b.status.until : 0) - (a.status.kind === "free" ? a.status.until : 0));

  // Next window today when everyone shown (with a timetable) is free.
  const together = useMemo(() => {
    if (!at) return null;
    const withTT = visible.filter((p) => p.hasTimetable);
    if (withTT.length < 2) return null;
    const next = freeTogether(withTT.map((p) => p.slots), at.day, 8 * 60, 18 * 60, 30).find((w) => w.end > at.t + 10);
    return next ? { ...next, start: Math.max(next.start, at.t) } : null;
  }, [at, visible]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      {me && !me.person.hasTimetable ? (
        <section className="rounded-3xl bg-accent p-5 text-on-fill">
          <h2 className="text-title font-extrabold">Add your timetable</h2>
          <p className="mt-1 mb-4 text-sub">Then this shows your next class, and friends can see when you&apos;re free.</p>
          <Link href="/app/me" className="inline-flex min-h-12 items-center rounded-2xl bg-on-fill px-5 font-semibold text-[#fcfdfc]">
            Import it
          </Link>
        </section>
      ) : (
        <Hero status={ready ? me.status : null} t={at?.t ?? 0} onOpen={() => me && openPerson(me.person.id)} />
      )}

      {ready && <InstallCard />}

      <GroupChips />

      {together && (
        <Link
          href="/app/week"
          onClick={() => setWeekMode("compare")}
          className="flex min-h-14 items-center gap-3 rounded-2xl bg-free-soft px-4 py-2.5 text-free-fg"
        >
          <span className="flex-1">
            <span className="block text-sub">{together.start === at?.t ? "Everyone is free right now" : "Everyone is free"}</span>
            <b>
              {fmtTime(together.start)} to {fmtTime(together.end)}
            </b>
          </span>
          <IconChevron size={20} />
        </Link>
      )}

      <Reveal
        ready={ready}
        skeleton={
          <section>
            <SectionTitle>Friends</SectionTitle>
            <SkeletonRows n={5} />
          </section>
        }
      >
        {!at ? null : data.friends.length === 0 ? (
          <section className="rounded-3xl bg-surface p-5">
            <h2 className="text-title font-bold">No friends here yet</h2>
            <p className="mt-1 mb-4 text-sub text-muted">
              Send them your ID{data.me && <>, <Handle name={data.me.name} tag={data.me.tag} className="font-semibold text-fg" /></>}, or add theirs.
            </p>
            <Link href="/app/friends" className={buttonClass()}>
              Add friends
            </Link>
          </section>
        ) : friends.length === 0 ? (
          <p className="text-sub text-muted">Nobody is in this group yet. Add people to it on Friends.</p>
        ) : (
          <div key={groupId} className="rise flex flex-col gap-5">
            <Section title="Free" items={free} t={at.t} />
            <Section title="In class" items={of("class")} t={at.t} />
            <Section title="Coming in later" items={of("before")} t={at.t} />
            <Section title="Not around" items={of("done", "off", "unknown")} t={at.t} />
          </div>
        )}
      </Reveal>
    </div>
  );
}
