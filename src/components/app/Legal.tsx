import Link from "next/link";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/app/Shell";

export const LEGAL_UPDATED = "24 December 2026";
export const CONTACT_URL = "https://github.com/SigniorAtif/Whereabouts/issues";

export function LegalLinks({ className = "" }: { className?: string }) {
  return (
    <div className={`flex gap-2 text-sub text-muted ${className}`}>
      <Link href="/privacy" className="grid min-h-11 place-items-center px-3 hover:text-fg">
        Privacy
      </Link>
      <Link href="/terms" className="grid min-h-11 place-items-center px-3 hover:text-fg">
        Terms
      </Link>
    </div>
  );
}

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-2xl px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-16">
      <Link href="/" className="inline-flex min-h-11 items-center">
        <Wordmark />
      </Link>
      <h1 className="mt-8 text-hero font-extrabold tracking-[-0.03em]">{title}</h1>
      <p className="mt-1 text-sub text-muted">Last updated {LEGAL_UPDATED}</p>
      <div className="mt-6 flex flex-col gap-4 [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-4 [&_h2]:text-title [&_h2]:font-bold [&_li]:mb-2 [&_li]:ml-5 [&_li]:list-disc">
        {children}
      </div>
      <LegalLinks className="mt-10 -ml-3" />
    </div>
  );
}
