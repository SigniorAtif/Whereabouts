"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { PersonSheet } from "@/components/app/PersonSheet";
import { TimeControl } from "@/components/app/TimeControl";
import { Button } from "@/components/ui/Button";
import { IconFriends, IconMap, IconNow, IconWeek } from "@/components/ui/icons";
import { Avatar } from "@/components/ui/Person";
import { useApp } from "@/lib/store/context";
import { UiProvider } from "@/lib/ui-context";

const TABS = [
  { href: "/app", label: "Now", icon: IconNow },
  { href: "/app/week", label: "Week", icon: IconWeek },
  { href: "/app/map", label: "Map", icon: IconMap },
  { href: "/app/friends", label: "Friends", icon: IconFriends },
] as const;

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`text-title font-extrabold tracking-[-0.03em] ${className}`}>
      whereabouts<span className="rounded-md bg-accent px-1 text-on-fill">?</span>
    </span>
  );
}

function Badge({ n }: { n: number }) {
  if (n === 0) return null;
  return (
    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-danger px-1 text-cap font-bold text-canvas">
      {n}
      <span className="sr-only"> friend requests</span>
    </span>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const { phase, data, stale, reload } = useApp();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (phase === "signed-out") router.replace("/login");
    else if (phase === "ready" && !data.me) router.replace("/onboarding");
  }, [phase, data.me, router]);

  const pending = data.requests.filter((r) => r.direction === "in").length;
  const active = (href: string) => (href === "/app" ? path === "/app" : path.startsWith(href));
  const title = TABS.find((t) => active(t.href))?.label ?? "You";
  const timed = path === "/app" || path === "/app/map";
  const retry = () => void reload().catch(() => undefined);

  return (
    <UiProvider>
      <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col">
        <header className="pt-safe sticky top-0 z-30 bg-canvas">
          <div className="flex h-16 items-center gap-2 px-4">
            <h1 className="grid flex-1 text-hero font-extrabold tracking-[-0.03em] md:hidden">
              {[...TABS.map((t) => t.label), "You"].map((t) => (
                <span key={t} className="swap [grid-area:1/1]" data-on={t === title || undefined} aria-hidden={t !== title}>
                  {t}
                </span>
              ))}
            </h1>
            <Link href="/app" aria-label="Whereabouts, home" className="hidden md:block">
              <Wordmark />
            </Link>
            <nav className="hidden flex-1 items-center gap-1 pl-6 md:flex" aria-label="Main">
              {TABS.map((t) => (
                <Link
                  key={t.href}
                  href={t.href}
                  aria-current={active(t.href) ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-2 rounded-full px-4 text-sub font-semibold transition-colors ${
                    active(t.href) ? "bg-sunken" : "text-muted hover:text-fg"
                  }`}
                >
                  {t.label}
                  {t.href === "/app/friends" && <Badge n={pending} />}
                </Link>
              ))}
            </nav>
            <div className="swap swap-slide flex" data-on={timed || undefined}>
              <TimeControl />
            </div>
            <Link href="/app/me" aria-label="You: timetable and account" className="relative z-10 -mr-1 grid size-12 place-items-center rounded-full">
              {data.me ? <Avatar person={{ ...data.me, isMe: true }} size={40} /> : <span className="skel !rounded-full" style={{ width: 40, height: 40 }} />}
            </Link>
          </div>
          {stale && phase === "ready" && (
            <button type="button" onClick={retry} className="flex min-h-11 w-full items-center justify-between gap-3 bg-sunken px-4 text-left text-sub">
              <span className="text-muted">Can&apos;t refresh. Showing the last saved copy.</span>
              <b>Retry</b>
            </button>
          )}
        </header>

        <main className="flex-1 overflow-x-clip px-4 pt-1 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-12">
          {phase === "failed" ? (
            <div className="mx-auto mt-[20vh] max-w-xs text-center">
              <h2 className="text-title font-bold">Can&apos;t reach the server</h2>
              <p className="mt-1 mb-5 text-sub text-muted">Check your connection, then try again.</p>
              <Button onClick={retry}>Try again</Button>
            </div>
          ) : (
            <div className="pages">{children}</div>
          )}
        </main>

        <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-edge bg-surface select-none md:hidden" aria-label="Main">
          <div className="mx-auto grid max-w-md grid-cols-4">
            {TABS.map(({ href, label, icon: Icon }) => {
              const on = active(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={on ? "page" : undefined}
                  className={`flex h-[4.25rem] flex-col items-center justify-center gap-0.5 text-cap font-semibold ${on ? "text-fg" : "text-muted"}`}
                >
                  <span className={`relative grid h-8 w-14 place-items-center rounded-full transition-colors ${on ? "bg-accent text-on-fill" : ""}`}>
                    <Icon />
                    {href === "/app/friends" && (
                      <span className="absolute -top-1 right-0">
                        <Badge n={pending} />
                      </span>
                    )}
                  </span>
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
      <PersonSheet />
    </UiProvider>
  );
}

/** "Everyone" plus your groups; filters Now, Week and Map together. The chips swipe
 *  sideways and fade at the edges; `end` stays put on the right,
 *  behind a line the chips fade into. */
export function GroupChips({ end }: { end?: ReactNode }) {
  const { data, groupId, setGroupId } = useApp();
  const row = useRef<HTMLDivElement>(null);
  const placed = useRef(false);
  useEffect(() => {
    const el = row.current;
    const chip = el?.querySelector<HTMLElement>("[data-current]");
    if (el && chip) el.scrollTo({ left: chip.offsetLeft - (el.clientWidth - chip.offsetWidth) / 2, behavior: placed.current ? "smooth" : "instant" });
    placed.current = true;
  }, [groupId]);
  if (!data.me)
    return (
      <div className="flex gap-2" aria-hidden>
        {["6.5rem", "5.5rem", "5rem"].map((w) => (
          <span key={w} className="skel !rounded-full" style={{ width: w, height: "2.75rem" }} />
        ))}
      </div>
    );
  if (data.groups.length === 0 && !end) return null;
  const chip = (id: string | null, label: string) => (
    <button
      key={id ?? "all"}
      type="button"
      aria-pressed={groupId === id}
      data-current={groupId === id || undefined}
      onClick={() => setGroupId(id)}
      className={`min-h-11 max-w-48 shrink-0 truncate rounded-full px-4 text-sub font-semibold transition-colors ${
        groupId === id ? "bg-fg text-canvas" : "bg-sunken text-muted hover:text-fg"
      }`}
    >
      {label}
    </button>
  );
  return (
    <div className="flex items-center">
      <div
        ref={row}
        role="group"
        aria-label="Group"
        className={`no-bar fade-x relative -ml-4 flex min-w-0 flex-1 gap-2 overflow-x-auto overscroll-x-contain px-4 ${end ? "" : "-mr-4"}`}
      >
        {chip(null, "Everyone")}
        {data.groups.map((g) => chip(g.id, g.name))}
      </div>
      {end && (
        <>
          <span className="mr-3 h-8 w-0.5 shrink-0 rounded-full bg-edge-2" aria-hidden />
          {end}
        </>
      )}
    </div>
  );
}
