"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { IconClose } from "@/components/ui/icons";

/** How much of the gap to the finger the sheet closes per 60 Hz frame. Under 1 it
 *  trails a little, which is what makes it feel heavy. */
const FOLLOW = 0.32;
/** Longer than the closing slide in globals.css. */
const GONE_MS = 600;

interface Drag {
  y: number;
  /** Where the finger wants the sheet, and where it is. */
  want: number;
  at: number;
  /** Finger speed in px/ms, smoothed. */
  v: number;
  last: { y: number; t: number };
  raf: number;
}

/** Bottom sheet. Pull the header down, tap outside, or go back to close it. */
export function Sheet({
  open,
  onClose,
  title,
  children,
  clear = false,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  /** No dimming, for sheets that change what's behind them. */
  clear?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const drag = useRef<Drag | null>(null);

  // What was in it stays until it has slid away, so it leaves at full height.
  const [kept, setKept] = useState<ReactNode>(null);
  if (open && kept !== children) setKept(children);
  useEffect(() => {
    if (open) return;
    const id = setTimeout(() => setKept(null), GONE_MS);
    return () => clearTimeout(id);
  }, [open]);

  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) {
      d.style.removeProperty("--drag");
      d.style.removeProperty("--dim");
      d.showModal();
      // Start on the sheet, not its close button, so no ring shows on open.
      d.focus();
    } else if (!open && d.open) d.close();
  }, [open]);
  useEffect(() => () => cancelAnimationFrame(drag.current?.raf ?? 0), []);

  const place = (el: HTMLElement, y: number) => {
    el.style.setProperty("--drag", `${y}px`);
    el.style.setProperty("--dim", `${Math.max(0, 1 - y / el.offsetHeight)}`);
  };
  const start = (e: PointerEvent<HTMLElement>) => {
    if ((e.target as Element).closest("button")) return;
    const el = ref.current!;
    const d: Drag = { y: e.clientY, want: 0, at: 0, v: 0, last: { y: e.clientY, t: e.timeStamp }, raf: 0 };
    drag.current = d;
    e.currentTarget.setPointerCapture(e.pointerId);
    el.dataset.dragging = "";
    let before = performance.now();
    const step = (now: number) => {
      const frames = Math.min(4, Math.max(0, now - before) / (1000 / 60));
      before = now;
      d.at += (d.want - d.at) * (1 - (1 - FOLLOW) ** frames);
      place(el, d.at);
      d.raf = requestAnimationFrame(step);
    };
    d.raf = requestAnimationFrame(step);
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    d.want = Math.max(0, e.clientY - d.y);
    const dt = e.timeStamp - d.last.t;
    if (dt > 0) {
      d.v = d.v * 0.4 + ((e.clientY - d.last.y) / dt) * 0.6;
      d.last = { y: e.clientY, t: e.timeStamp };
    }
  };
  const end = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    cancelAnimationFrame(d.raf);
    const el = ref.current!;
    delete el.dataset.dragging;
    // A finger that stopped before letting go isn't a flick.
    const v = e.timeStamp - d.last.t > 80 ? 0 : d.v;
    if (e.type === "pointerup" && (d.want > el.offsetHeight * 0.35 || (v > 0.5 && d.want > 24)) && v > -0.2) onClose();
    else {
      el.style.removeProperty("--drag");
      el.style.removeProperty("--dim");
    }
  };

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      className="sheet"
      data-clear={clear || undefined}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div
        className="flex shrink-0 touch-none items-center gap-3 px-5 pt-5 pb-3 select-none"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <span className="absolute top-2 left-1/2 h-1 w-9 -translate-x-1/2 rounded-full bg-edge-2 md:hidden" />
        <div className="min-w-0 flex-1 text-title font-bold">{title}</div>
        <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 grid size-11 place-items-center rounded-full bg-sunken text-muted hover:text-fg">
          <IconClose size={20} />
        </button>
      </div>
      {/* No flex-1: some iOS versions count its 0% basis as 0px, and the sheet shrinks to its title. */}
      <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pt-1 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{open ? children : kept}</div>
    </dialog>
  );
}
