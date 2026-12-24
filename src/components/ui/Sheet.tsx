"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { IconClose } from "@/components/ui/icons";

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
  const drag = useRef<{ y: number; t: number } | null>(null);

  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) {
      d.style.removeProperty("--drag");
      d.showModal();
      // Start on the sheet, not its close button, so no ring shows on open.
      d.focus();
    } else if (!open && d.open) d.close();
  }, [open]);

  const move = (e: PointerEvent) => {
    if (!drag.current) return;
    ref.current!.style.setProperty("--drag", `${Math.max(0, e.clientY - drag.current.y)}px`);
  };
  const end = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const el = ref.current!;
    delete el.dataset.dragging;
    const dy = e.clientY - d.y;
    const fast = dy / Math.max(1, e.timeStamp - d.t) > 0.5;
    if (e.type === "pointerup" && (dy > 110 || (fast && dy > 24))) onClose();
    else el.style.removeProperty("--drag");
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
        onPointerDown={(e) => {
          if ((e.target as Element).closest("button")) return;
          drag.current = { y: e.clientY, t: e.timeStamp };
          e.currentTarget.setPointerCapture(e.pointerId);
          ref.current!.dataset.dragging = "";
        }}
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
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-1 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{children}</div>
    </dialog>
  );
}
