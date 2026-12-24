"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { HandleForm } from "@/components/app/HandleForm";
import { Wordmark } from "@/components/app/Shell";
import { InstallAction } from "@/components/app/Install";
import { ShareId } from "@/components/app/FriendsView";
import { Button, buttonClass } from "@/components/ui/Button";
import { IconDownload } from "@/components/ui/icons";
import { ImportPanel } from "@/components/timetable/ImportPanel";
import { useApp } from "@/lib/store/context";

const STEPS = ["Your ID", "Timetable", "Friends"] as const;

export default function Onboarding() {
  const { phase, data } = useApp();
  const router = useRouter();
  const [picked, setStep] = useState<0 | 1 | 2 | null>(null);
  // Resume where they left off: no ID yet → 0, no timetable → 1, else 2.
  const step = picked ?? (phase === "ready" ? (!data.me ? 0 : !data.timetable ? 1 : 2) : null);

  useEffect(() => {
    if (phase === "signed-out") router.replace("/login");
  }, [phase, router]);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <Wordmark />
      <ol className="mt-6 flex gap-2" aria-label="Setup steps">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={step === i ? "step" : undefined} className={`flex-1 text-sub font-semibold ${step === i ? "" : "text-muted"}`}>
            <span className={`mb-2 block h-1.5 rounded-full transition-colors duration-300 ${step !== null && i <= step ? "bg-fg" : "bg-sunken"}`} />
            {s}
          </li>
        ))}
      </ol>

      <div className="mt-8 flex flex-1 flex-col">
        {step === null && (
          <div aria-hidden>
            <p className="text-hero"><span className="skel" style={{ width: "13rem" }} /></p>
            <p className="mt-1 mb-6"><span className="skel" style={{ width: "17rem" }} /></p>
            <span className="skel block" style={{ height: "3.5rem", width: "100%", borderRadius: "1rem" }} />
          </div>
        )}
        {step === 0 && (
          <div className="rise">
            <h1 className="text-hero font-extrabold tracking-[-0.03em]">Pick your name</h1>
            <p className="mt-1 mb-6 text-muted">It works like a game ID: a name and a tag.</p>
            <HandleForm initial={data.me} submitLabel="Continue" onDone={() => setStep(1)} />
          </div>
        )}
        {step === 1 && (
          <div className="rise flex flex-col">
            <h1 className="text-hero font-extrabold tracking-[-0.03em]">Bring your timetable</h1>
            <p className="mt-1 mb-6 text-muted">Straight from Kaya, or from a screenshot.</p>
            <ImportPanel onSaved={() => setStep(2)} />
            <Button kind="bare" className="mt-2" onClick={() => setStep(2)}>
              Skip for now
            </Button>
          </div>
        )}
        {step === 2 && data.me && (
          <div className="rise flex flex-1 flex-col">
            <h1 className="text-hero font-extrabold tracking-[-0.03em]">Now your people</h1>
            <p className="mt-1 mb-6 text-muted">Send friends your ID. Once they accept, you see each other&apos;s week.</p>
            <ShareId />
            <div className="mt-auto flex flex-col gap-2 pt-8">
              <InstallAction>
                {(install) => (
                  <Button kind="quiet" className="min-h-14 md:hidden" onClick={install}>
                    <IconDownload size={20} /> Add to home screen
                  </Button>
                )}
              </InstallAction>
              <Link href="/app/friends" className={buttonClass("quiet", "min-h-14")}>
                Add a friend by ID
              </Link>
              <Link href="/app" className={buttonClass("primary", "min-h-14")}>
                Open the app
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
