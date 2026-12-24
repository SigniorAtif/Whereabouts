"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import GoogleButton from "@/components/app/GoogleButton";
import { LegalLinks } from "@/components/app/Legal";
import { Wordmark } from "@/components/app/Shell";
import { Button, ErrorText } from "@/components/ui/Button";
import { KIIT_DOMAIN } from "@/lib/kiit";
import { useApp } from "@/lib/store/context";
import type { GoogleCredential } from "@/lib/store/types";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

export default function AuthForm() {
  const { store, phase, data, reload } = useApp();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Remounting the Google button after a failed attempt gives it a fresh nonce.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (phase === "ready") router.replace(data.me ? "/app" : "/onboarding");
  }, [phase, data.me, router]);

  const signIn = async (credential?: GoogleCredential) => {
    setBusy(true);
    setError(null);
    try {
      await store.signInWithGoogle(credential);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setAttempt((n) => n + 1);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-sm flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <Link href="/" className="inline-flex min-h-11 items-center self-start">
        <Wordmark />
      </Link>
      {/* The button sits low, where a thumb is. */}
      <div className="flex flex-1 flex-col justify-end gap-4 pb-6 md:justify-center">
        <div>
          <h1 className="text-hero font-extrabold tracking-[-0.03em]">Sign in with KIIT</h1>
          <p className="mt-2 text-muted">
            Use your <b className="text-fg">@{KIIT_DOMAIN}</b> Google account. Personal Gmail won&apos;t work.
          </p>
        </div>
        {store.mode === "demo" ? (
          <>
            <p className="rounded-2xl bg-sunken px-4 py-3 text-sub text-muted">
              Demo mode: this skips Google, keeps your data in this browser, and fills the app with made-up friends.
            </p>
            <Button className="min-h-14" disabled={busy} onClick={() => signIn()}>
              {busy ? "Signing you in…" : "Continue"}
            </Button>
          </>
        ) : GOOGLE_CLIENT_ID ? (
          <div className={busy ? "pointer-events-none opacity-50" : ""}>
            <GoogleButton key={attempt} clientId={GOOGLE_CLIENT_ID} onCredential={signIn} onError={setError} />
            {busy && <p className="mt-3 text-center text-sub text-muted">Signing you in…</p>}
          </div>
        ) : (
          <p className="text-muted">Sign-in isn&apos;t switched on yet. Check back soon.</p>
        )}
        <ErrorText>{error}</ErrorText>
      </div>
      <LegalLinks className="justify-center" />
    </div>
  );
}
