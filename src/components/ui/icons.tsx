import type { ReactNode } from "react";

// 24px box, 1.9 stroke, round ends.
function Svg({ size = 24, children }: { size?: number; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="shrink-0"
    >
      {children}
    </svg>
  );
}

type P = { size?: number };
export const IconNow = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Svg>;
export const IconWeek = (p: P) => <Svg {...p}><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M8 3v4M16 3v4M3.5 10.5h17" /></Svg>;
export const IconMap = (p: P) => <Svg {...p}><path d="M12 21c4-4.4 6.5-7.7 6.5-11A6.5 6.5 0 0 0 5.5 10c0 3.3 2.5 6.6 6.5 11Z" /><circle cx="12" cy="10" r="2.3" /></Svg>;
export const IconFriends = (p: P) => <Svg {...p}><circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 19.5c.5-3.5 3-5.5 6.5-5.5s6 2 6.5 5.5M15.5 5.3a3.3 3.3 0 0 1 0 6.4M18 14.4c2 .8 3.2 2.5 3.5 5.1" /></Svg>;
export const IconPerson = (p: P) => <Svg {...p}><circle cx="12" cy="8.5" r="3.7" /><path d="M5 20c.5-3.8 3.2-6 7-6s6.5 2.2 7 6" /></Svg>;
export const IconCopy = (p: P) => <Svg {...p}><rect x="8.5" y="8.5" width="12" height="12" rx="2.5" /><path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5" /></Svg>;
export const IconShare = (p: P) => <Svg {...p}><path d="M12 15V3.5M7.5 7.5 12 3.5l4.5 4M5 12v6a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18v-6" /></Svg>;
export const IconBack = (p: P) => <Svg {...p}><path d="m14.5 5-7 7 7 7" /></Svg>;
export const IconChevron = (p: P) => <Svg {...p}><path d="m9 5 7 7-7 7" /></Svg>;
export const IconClose = (p: P) => <Svg {...p}><path d="M6 6l12 12M18 6 6 18" /></Svg>;
export const IconCheck = (p: P) => <Svg {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></Svg>;
export const IconPlus = (p: P) => <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>;
export const IconDownload = (p: P) => <Svg {...p}><path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14" /></Svg>;
export const IconAddBox = (p: P) => <Svg {...p}><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><path d="M12 8v8M8 12h8" /></Svg>;
export const IconShuffle = (p: P) => <Svg {...p}><path d="M19.5 8A8 8 0 1 0 20 13M20 4v4.5h-4.5" /></Svg>;
