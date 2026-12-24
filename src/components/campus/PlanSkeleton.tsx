import { BLOCKS, BOUNDS } from "@/campus/shape";

const path = (p: readonly (readonly number[])[]) => `M${p.map(([x, y]) => `${x} ${y}`).join("L")}Z`;

/** The campus outline while the 3D model downloads. */
export function PlanSkeleton() {
  const d = BLOCKS.map((b) => path(b.outline) + b.holes.map(path).join("")).join("");
  const box = { x: BOUNDS.x0, y: BOUNDS.y0, width: BOUNDS.w, height: BOUNDS.h };
  return (
    <svg className="absolute inset-0 size-full p-[12%]" viewBox={`${BOUNDS.x0} ${BOUNDS.y0} ${BOUNDS.w} ${BOUNDS.h}`} aria-hidden>
      <defs>
        <clipPath id="plan-skel">
          <path d={d} clipRule="evenodd" />
        </clipPath>
        <linearGradient id="plan-light">
          <stop offset="0.3" stopColor="var(--edge-2)" stopOpacity="0" />
          <stop offset="0.5" stopColor="var(--edge-2)" stopOpacity="0.7" />
          <stop offset="0.7" stopColor="var(--edge-2)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={d} fillRule="evenodd" fill="var(--sunken)" stroke="var(--edge-2)" strokeWidth={1} />
      <g clipPath="url(#plan-skel)">
        <rect className="sweep" {...box} fill="url(#plan-light)" style={{ transformBox: "fill-box" }} />
      </g>
    </svg>
  );
}
