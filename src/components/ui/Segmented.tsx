import type { ReactNode } from "react";

export interface Option<T> {
  value: T;
  label: ReactNode;
  /** Small marker, e.g. today in a day picker. */
  dot?: boolean;
  aria?: string;
}

/** Equal-width choices that always fit the screen: days, floors, views. */
export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly Option<T>[];
  value: T | null;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-2xl bg-sunken p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            aria-label={o.aria}
            onClick={() => onChange(o.value)}
            className={`relative flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1 rounded-xl text-sub font-semibold transition-colors ${
              on ? "bg-raised text-fg shadow-[0_1px_3px_rgb(0_0_0/0.16)]" : "text-muted hover:text-fg"
            }`}
          >
            {o.label}
            {o.dot && <span className="absolute bottom-1 size-1 rounded-full bg-current" />}
          </button>
        );
      })}
    </div>
  );
}
