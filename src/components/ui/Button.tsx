import type { ComponentProps } from "react";

const BASE =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-5 text-body font-semibold transition-[transform,background-color,opacity] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40";
const KIND = {
  primary: "bg-fg text-canvas hover:bg-fg/90",
  quiet: "bg-sunken text-fg hover:bg-edge",
  danger: "bg-danger-soft text-danger",
  bare: "text-muted hover:text-fg",
};
export type ButtonKind = keyof typeof KIND;

/** The same look for a <Link>. */
export const buttonClass = (kind: ButtonKind = "primary", extra = "") => `${BASE} ${KIND[kind]} ${extra}`;

export function Button({ kind = "primary", className = "", type = "button", ...rest }: ComponentProps<"button"> & { kind?: ButtonKind }) {
  return <button type={type} className={buttonClass(kind, className)} {...rest} />;
}

/** 16px or larger text, or iOS zooms the page when the field takes focus. */
export const inputClass =
  "min-h-12 w-full rounded-2xl border border-edge-2 bg-surface px-4 text-body outline-none placeholder:text-muted focus:border-fg focus:ring-1 focus:ring-fg";

export function ErrorText({ children }: { children: string | null }) {
  return children ? (
    <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-3 text-sub text-danger">
      {children}
    </p>
  ) : null;
}
