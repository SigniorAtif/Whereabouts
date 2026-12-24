import type { ReactNode } from "react";

/** Each tab in its own layer, so the one you leave can fade out under the one arriving. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page">{children}</div>;
}
