"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo } from "react";
import { InstallAction } from "@/components/app/Install";
import { LegalLinks } from "@/components/app/Legal";
import { Wordmark } from "@/components/app/Shell";
import { Button, buttonClass } from "@/components/ui/Button";
import { IconDownload } from "@/components/ui/icons";
import { locate } from "@/campus/rooms";
import type { Placement } from "@/lib/placements";
import { useApp } from "@/lib/store/context";
import { DEMO_FRIENDS, demoTimetable } from "@/lib/store/demo-seed";
import { statusAt } from "@/lib/timetable/status";
import { PlanSkeleton } from "@/components/campus/PlanSkeleton";
import { useMedia } from "@/lib/use-media";

const Campus3D = dynamic(() => import("@/components/campus/Campus3D"), { ssr: false, loading: () => <PlanSkeleton /> });

/** Made-up friends at a fixed moment (Tuesday 11:20), so the hero always has pins. */
function useHeroPins(): Placement[] {
  return useMemo(
    () =>
      DEMO_FRIENDS.map((f) => {
        const tt = demoTimetable(f.seed, f.section);
        const status = statusAt(tt.slots, { day: 1, t: 11 * 60 + 20 });
        const person = { ...f, isMe: false, slots: tt.slots, hasTimetable: true };
        return { person, status, loc: status.kind === "class" ? locate(status.slot.room) : null };
      }),
    [],
  );
}

export default function Landing() {
  const { phase, data } = useApp();
  const pins = useHeroPins();
  const dark = useMedia("(prefers-color-scheme: dark)");
  const signedIn = phase === "ready";

  return (
    <div className="pt-safe flex min-h-dvh flex-col">
      <header className="flex h-16 items-center justify-between px-5 md:px-8">
        <Wordmark />
        {!signedIn && (
          <Link href="/login" className="hidden min-h-11 items-center font-semibold md:flex">
            Sign in
          </Link>
        )}
      </header>

      <main className="grid flex-1 grid-rows-[minmax(16rem,1fr)_auto] md:grid-cols-[minmax(380px,0.85fr)_1.15fr] md:grid-rows-1">
        <div className="relative md:order-2">
          <Campus3D key={dark ? "dark" : "light"} className="fade-in absolute inset-0" placements={pins} autoplay />
        </div>

        <div className="flex flex-col justify-center px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:order-1 md:px-8 md:pb-24">
          <h1 className="max-w-[16ch] text-[2.375rem] leading-[1.04] font-extrabold tracking-[-0.035em] md:text-[3.5rem]">
            Who&apos;s free, who&apos;s in class, and which room.
          </h1>
          <p className="mt-3 max-w-[42ch] text-muted">
            Your friends&apos; KIIT timetables in one place, with everyone pinned on Campus 25.
          </p>
          <div className="mt-6 flex flex-col gap-3 md:items-start">
            <Link href={signedIn ? (data.me ? "/app" : "/onboarding") : "/login"} className={buttonClass("primary", "min-h-14")}>
              {signedIn ? "Open the app" : "Sign in with KIIT Google"}
            </Link>
            <InstallAction>
              {(install) => (
                <Button kind="quiet" className="min-h-14 md:hidden" onClick={install}>
                  <IconDownload size={20} /> Add to home screen
                </Button>
              )}
            </InstallAction>
          </div>
          <LegalLinks className="mt-3 justify-center md:justify-start" />
        </div>
      </main>
    </div>
  );
}
