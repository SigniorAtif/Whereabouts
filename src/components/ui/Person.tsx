import type { ReactNode } from "react";
import { colorOf } from "@/lib/colors";

export function Handle({ name, tag, className }: { name: string; tag: string; className?: string }) {
  return (
    <span className={className}>
      {name}
      <span className="font-normal text-muted">#{tag}</span>
    </span>
  );
}

export function Avatar({ person, size = 44 }: { person: { id: string; name: string; color: number; isMe?: boolean }; size?: number }) {
  return (
    <span
      className="inline-grid shrink-0 place-items-center rounded-full font-bold text-on-fill"
      style={{ width: size, height: size, background: colorOf(person), fontSize: size * 0.42 }}
      aria-hidden
    >
      {person.name.slice(0, 1).toUpperCase()}
    </span>
  );
}

/** The one list row for people, everywhere. */
export function PersonRow({
  person,
  title,
  sub,
  end,
  onClick,
}: {
  person: { id: string; name: string; color: number; isMe?: boolean };
  title?: ReactNode;
  sub: ReactNode;
  end?: ReactNode;
  onClick?: () => void;
}) {
  const body = (
    <>
      <Avatar person={person} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-body font-semibold">{title ?? (person.isMe ? "You" : person.name)}</span>
        <span className="block truncate text-sub text-muted">{sub}</span>
      </span>
      {end}
    </>
  );
  const cls = "flex min-h-16 items-center gap-3 py-2 text-left";
  return onClick ? (
    <button type="button" onClick={onClick} className={`${cls} -mx-2 w-[calc(100%+1rem)] rounded-2xl px-2 transition-colors hover:bg-sunken/60 active:bg-sunken`}>
      {body}
    </button>
  ) : (
    <div className={`${cls} w-full`}>{body}</div>
  );
}

export function SectionTitle({ children, end }: { children: ReactNode; end?: ReactNode }) {
  return (
    <div className="flex min-h-9 items-center justify-between gap-3">
      <h2 className="text-body font-bold">{children}</h2>
      {end}
    </div>
  );
}
