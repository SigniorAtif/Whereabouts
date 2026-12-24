"use client";

import { useState, type ReactNode } from "react";

/** A value that isn't here yet: a shimmering bar, then the value wipes in over it. */
export function Fill({ ready, w, children, className = "" }: { ready: boolean; w: string; children: ReactNode; className?: string }) {
  // Only values that were waited for wipe in; cached ones just show.
  const [waited] = useState(!ready);
  const [done, setDone] = useState(false);
  if (!ready) return <span className="skel" style={{ width: w }} aria-hidden />;
  return (
    <span className={`${waited && !done ? "wipe inline-block max-w-full" : ""} ${className}`} onAnimationEnd={() => setDone(true)}>
      {children}
    </span>
  );
}

/** The same for a whole block, with its own skeleton. */
export function Reveal({ ready, skeleton, children, className = "" }: { ready: boolean; skeleton: ReactNode; children: ReactNode; className?: string }) {
  const [waited] = useState(!ready);
  const [done, setDone] = useState(false);
  if (!ready) return skeleton;
  return (
    <div className={`${waited && !done ? "wipe" : ""} ${className}`} onAnimationEnd={(e) => e.target === e.currentTarget && setDone(true)}>
      {children}
    </div>
  );
}

/** Rows shaped like PersonRow while the people load. */
export function SkeletonRows({ n }: { n: number }) {
  return (
    <div aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="flex min-h-16 items-center gap-3 py-2">
          <span className="skel size-11 !rounded-full" style={{ height: 44 }} />
          <span className="flex flex-1 flex-col gap-1">
            <span className="text-body"><span className="skel" style={{ width: `${32 + ((i * 13) % 24)}%` }} /></span>
            <span className="text-sub"><span className="skel" style={{ width: `${48 + ((i * 17) % 26)}%` }} /></span>
          </span>
        </div>
      ))}
    </div>
  );
}
