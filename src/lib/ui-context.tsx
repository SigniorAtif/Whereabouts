"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

export type WeekMode = "mine" | "compare";

interface Ui {
  /** Whose sheet is open, and on which day (null = the day being shown). */
  sheet: { id: string; day: number | null } | null;
  openPerson: (id: string, day?: number) => void;
  closePerson: () => void;
  /** Person the map should fly to. A new object each time, so repeats count. */
  mapFocus: { id: string } | null;
  showOnMap: (id: string) => void;
  weekMode: WeekMode;
  setWeekMode: (m: WeekMode) => void;
}

const Ctx = createContext<Ui | null>(null);

/** What the tabs share: the person sheet, the map's focus and Week's view. */
export function UiProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [sheet, setSheet] = useState<Ui["sheet"]>(null);
  const [mapFocus, setMapFocus] = useState<Ui["mapFocus"]>(null);
  const [weekMode, setWeekMode] = useState<WeekMode>("mine");
  const openPerson = useCallback((id: string, day?: number) => setSheet({ id, day: day ?? null }), []);
  const closePerson = useCallback(() => setSheet(null), []);
  const showOnMap = useCallback(
    (id: string) => {
      setSheet(null);
      setMapFocus({ id });
      router.push("/app/map");
    },
    [router],
  );
  const value = useMemo(
    () => ({ sheet, openPerson, closePerson, mapFocus, showOnMap, weekMode, setWeekMode }),
    [sheet, openPerson, closePerson, mapFocus, showOnMap, weekMode],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useUi(): Ui {
  const v = useContext(Ctx);
  if (!v) throw new Error("useUi outside UiProvider");
  return v;
}
