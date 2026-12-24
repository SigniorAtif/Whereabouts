"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { polyPath, starPoints } from "@/campus/geometry";
import { cellCenter, clusterOffset, ROOMS, roomCode } from "@/campus/rooms";
import { BLOCK_LABELS, BLOCKS, BOUNDS, DOME, floorShort, STAIRS, TOILETS } from "@/campus/shape";
import { colorOf } from "@/lib/colors";
import type { Placement } from "@/lib/placements";

const PAD = 24;
const VB = { x: BOUNDS.x0 - PAD, y: BOUNDS.y0 - PAD, w: BOUNDS.w + PAD * 2, h: BOUNDS.h + PAD * 2 };
const K_MIN = 0.85;
const K_MAX = 9;
/** Room codes appear once a room is about 36px wide on screen. */
const DETAIL_PX_PER_UNIT = 0.75;
const LABEL_PX = 11;
const DOT_PX = 14;

interface View {
  x: number;
  y: number;
  k: number;
}

export interface FloorPlanProps {
  /** Which floor's people to draw. */
  floor: number | "all";
  placements: Placement[];
  /** Person id to fly to. */
  focusId?: string | null;
  onPick?: (p: Placement) => void;
  className?: string;
}

export default function FloorPlan({ floor, placements, focusId, onPick, className }: FloorPlanProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const worldRef = useRef<SVGGElement>(null);
  const dotsRef = useRef<SVGGElement>(null);
  const view = useRef<View>({ x: 0, y: 0, k: 1 });
  const [detail, setDetail] = useState(false);

  const shown = useMemo(
    () => placements.filter((p) => p.loc?.onMap && p.loc.cell && (floor === "all" || p.loc.floor === floor)),
    [placements, floor],
  );

  // Rooms with someone in them on this floor (or any floor when "all").
  const occupied = useMemo(() => {
    const m = new Map<string, string>();
    for (const p of shown) m.set(p.loc!.cell!.wing + p.loc!.cell!.n, colorOf({ ...p.person }));
    return m;
  }, [shown]);

  const dots = useMemo(() => {
    const groups = new Map<string, Placement[]>();
    for (const p of shown) {
      const key = p.loc!.cell!.wing + p.loc!.cell!.n;
      groups.set(key, [...(groups.get(key) ?? []), p]);
    }
    return [...groups.values()].flatMap((g) =>
      g.map((p, i) => {
        const [cx, cy] = cellCenter(p.loc!.cell!);
        const [ox, oy] = clusterOffset(i, g.length, 8);
        return { p, x: cx + ox, y: cy + oy };
      }),
    );
  }, [shown]);

  /** Push the current view into the DOM without a React render. */
  const apply = useCallback(() => {
    const { x, y, k } = view.current;
    const box = svgRef.current?.getBoundingClientRect();
    // Screen pixels per plan unit at k = 1 (the viewBox is fitted, "meet").
    const ppu = box && box.width ? Math.min(box.width / VB.w, box.height / VB.h) : 1;
    const dotScale = DOT_PX / (7.5 * ppu);
    const world = worldRef.current;
    if (world) {
      world.setAttribute("transform", `translate(${x} ${y}) scale(${k})`);
      world.style.setProperty("--fs", `${LABEL_PX / (k * ppu)}px`);
    }
    dotsRef.current?.querySelectorAll<SVGGElement>("[data-x]").forEach((el) => {
      const dx = Number(el.dataset.x);
      const dy = Number(el.dataset.y);
      el.setAttribute("transform", `translate(${x + k * dx} ${y + k * dy}) scale(${dotScale})`);
    });
    const want = k * ppu >= DETAIL_PX_PER_UNIT;
    setDetail((d) => (d !== want ? want : d));
  }, []);

  useEffect(apply, [apply, dots]);
  useEffect(() => {
    const ro = new ResizeObserver(() => apply());
    ro.observe(svgRef.current!);
    return () => ro.disconnect();
  }, [apply]);

  const clamp = useCallback(() => {
    const v = view.current;
    v.k = Math.min(K_MAX, Math.max(K_MIN, v.k));
    // Keep at least a third of the plan on screen.
    const minX = VB.x + VB.w / 3 - (VB.x + VB.w) * v.k;
    const maxX = VB.x + (VB.w * 2) / 3 - VB.x * v.k;
    const minY = VB.y + VB.h / 3 - (VB.y + VB.h) * v.k;
    const maxY = VB.y + (VB.h * 2) / 3 - VB.y * v.k;
    v.x = Math.min(maxX, Math.max(minX, v.x));
    v.y = Math.min(maxY, Math.max(minY, v.y));
  }, []);

  const toPlan = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current!;
    const m = svg.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    const pt = new DOMPoint(clientX, clientY).matrixTransform(m.inverse());
    return { x: pt.x, y: pt.y };
  }, []);

  const zoomAt = useCallback(
    (px: number, py: number, factor: number) => {
      const v = view.current;
      const k = Math.min(K_MAX, Math.max(K_MIN, v.k * factor));
      v.x = px - ((px - v.x) * k) / v.k;
      v.y = py - ((py - v.y) * k) / v.k;
      v.k = k;
      clamp();
      apply();
    },
    [apply, clamp],
  );

  const anim = useRef<number>(0);
  const flyTo = useCallback(
    (target: View) => {
      cancelAnimationFrame(anim.current);
      const from = { ...view.current };
      const t0 = performance.now();
      const step = (t: number) => {
        const u = Math.min(1, (t - t0) / 650);
        const e = 1 - Math.pow(1 - u, 4);
        view.current = { x: from.x + (target.x - from.x) * e, y: from.y + (target.y - from.y) * e, k: from.k + (target.k - from.k) * e };
        apply();
        if (u < 1) anim.current = requestAnimationFrame(step);
      };
      anim.current = requestAnimationFrame(step);
    },
    [apply],
  );

  useEffect(() => {
    if (!focusId) return;
    const d = dots.find((d) => d.p.person.id === focusId);
    if (!d) return;
    const k = 2.6;
    const cx = VB.x + VB.w / 2;
    const cy = VB.y + VB.h / 2;
    flyTo({ x: cx - d.x * k, y: cy - d.y * k, k });
  }, [focusId, dots, flyTo]);

  // Gestures: drag to pan, pinch or wheel to zoom, double tap to zoom in.
  useEffect(() => {
    const svg = svgRef.current!;
    const pts = new Map<number, { x: number; y: number }>();
    let start: { x: number; y: number } | null = null;
    let dragging = false;
    let pinch: { d: number; mx: number; my: number } | null = null;
    let lastTap = 0;

    const down = (e: PointerEvent) => {
      cancelAnimationFrame(anim.current);
      pts.set(e.pointerId, toPlan(e.clientX, e.clientY));
      start = { x: e.clientX, y: e.clientY };
      dragging = false;
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
        dragging = true;
      }
    };
    const move = (e: PointerEvent) => {
      if (!pts.has(e.pointerId)) return;
      const prev = pts.get(e.pointerId)!;
      const cur = toPlan(e.clientX, e.clientY);
      if (!dragging && start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 5) {
        dragging = true;
        svg.setPointerCapture(e.pointerId);
      }
      if (!dragging) return;
      pts.set(e.pointerId, cur);
      const v = view.current;
      if (pts.size >= 2 && pinch) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const k = Math.min(K_MAX, Math.max(K_MIN, (v.k * d) / (pinch.d || d)));
        v.x = mx - ((pinch.mx - v.x) * k) / v.k;
        v.y = my - ((pinch.my - v.y) * k) / v.k;
        v.k = k;
        pinch = { d, mx, my };
      } else {
        v.x += cur.x - prev.x;
        v.y += cur.y - prev.y;
      }
      clamp();
      apply();
    };
    const up = (e: PointerEvent) => {
      if (!dragging && e.pointerType !== "mouse") {
        const now = performance.now();
        if (now - lastTap < 300) {
          const p = toPlan(e.clientX, e.clientY);
          zoomAt(p.x, p.y, 2);
        }
        lastTap = now;
      }
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (pts.size === 0) dragging = false;
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const p = toPlan(e.clientX, e.clientY);
      zoomAt(p.x, p.y, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)));
    };
    const dbl = (e: MouseEvent) => {
      const p = toPlan(e.clientX, e.clientY);
      zoomAt(p.x, p.y, 2);
    };

    svg.addEventListener("pointerdown", down);
    svg.addEventListener("pointermove", move);
    svg.addEventListener("pointerup", up);
    svg.addEventListener("pointercancel", up);
    svg.addEventListener("wheel", wheel, { passive: false });
    svg.addEventListener("dblclick", dbl);
    return () => {
      svg.removeEventListener("pointerdown", down);
      svg.removeEventListener("pointermove", move);
      svg.removeEventListener("pointerup", up);
      svg.removeEventListener("pointercancel", up);
      svg.removeEventListener("wheel", wheel);
      svg.removeEventListener("dblclick", dbl);
    };
  }, [apply, clamp, toPlan, zoomAt]);

  const reset = () => flyTo({ x: 0, y: 0, k: 1 });
  const labelFloor = floor === "all" ? null : floor;

  return (
    <div className={`overflow-hidden ${className ?? "relative"}`}>
      <svg
        ref={svgRef}
        viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full touch-none select-none"
        role="img"
        aria-label={`Campus 25 plan${labelFloor === null ? "" : `, ${floorShort(labelFloor)}`}`}
      >
        <defs>
          <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="var(--edge)" strokeWidth="1" />
          </pattern>
          <pattern id="steps" width="5" height="5" patternUnits="userSpaceOnUse">
            <rect width="5" height="5" fill="var(--sunken)" />
            <line x1="0" y1="0" x2="5" y2="0" stroke="var(--edge-2)" strokeWidth="1.4" />
          </pattern>
        </defs>
        <g ref={worldRef}>
          {BLOCKS.map((b) => (
            <g key={b.id}>
              <path
                d={polyPath(b.outline) + " " + b.holes.map(polyPath).join(" ")}
                fillRule="evenodd"
                fill="var(--sunken)"
                stroke="var(--edge-2)"
                strokeWidth={1.2}
                vectorEffect="non-scaling-stroke"
              />
              {b.holes.map((h, i) => (
                <path key={i} d={polyPath(h)} fill="url(#hatch)" />
              ))}
            </g>
          ))}
          <path
            d={polyPath(starPoints(DOME.cx, DOME.cy, DOME.r, DOME.points))}
            fill="none"
            stroke="var(--edge-2)"
            vectorEffect="non-scaling-stroke"
          />
          <circle cx={DOME.cx} cy={DOME.cy} r={DOME.r * 0.28} fill="none" stroke="var(--edge)" vectorEffect="non-scaling-stroke" />
          {BLOCK_LABELS.map(({ text, at: [x, y] }) => (
            <text key={text} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={800} fill="var(--edge-2)">
              {text}
            </text>
          ))}
          {STAIRS.map((s, i) => (
            <path key={i} d={polyPath(s)} fill="url(#steps)" stroke="var(--edge-2)" vectorEffect="non-scaling-stroke" />
          ))}
          {TOILETS.map((t) => (
            <g key={`${t.x}`}>
              <rect x={t.x} y={t.y} width={t.w} height={t.h} fill="var(--edge)" stroke="var(--edge-2)" vectorEffect="non-scaling-stroke" />
              {detail && (
                <text x={t.x + t.w / 2} y={t.y + t.h / 2} textAnchor="middle" dominantBaseline="central" style={{ fontSize: "var(--fs)" }} fill="var(--muted)">
                  {t.label}
                </text>
              )}
            </g>
          ))}
          {ROOMS.map((r) => {
            const key = r.wing + r.n;
            const c = occupied.get(key);
            return (
              <g key={key}>
                <rect
                  x={r.x}
                  y={r.y}
                  width={r.w}
                  height={r.h}
                  rx={1.5}
                  fill={c ? c : "var(--surface)"}
                  fillOpacity={c ? 0.45 : 1}
                  stroke={c ? c : "var(--edge-2)"}
                  strokeOpacity={c ? 0.9 : 1}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
                {detail && (
                  <text
                    x={r.x + 2.5}
                    y={r.y + 2.5}
                    dominantBaseline="hanging"
                    style={{ fontSize: "var(--fs)" }}
                   
                    fill={c ? "var(--fg)" : "var(--muted)"}
                  >
                    {labelFloor === null ? `${r.wing}·${r.n}` : roomCode(r, labelFloor)}
                  </text>
                )}
              </g>
            );
          })}
        </g>
        <g ref={dotsRef}>
          {dots.map(({ p, x, y }) => {
            const color = colorOf(p.person);
            return (
              <g
                key={p.person.id}
                data-x={x}
                data-y={y}
                className="cursor-pointer"
                onClick={() => onPick?.(p)}
                role="button"
                aria-label={`${p.person.name}, ${p.loc?.code}`}
              >
                {p.person.isMe && (
                  <circle
                    r={7}
                    fill={color}
                    style={{ transformBox: "fill-box", transformOrigin: "center", animation: "ping-soft 2.2s ease-out infinite" }}
                  />
                )}
                <circle r={11} fill="transparent" />
                <circle r={7.5} fill={color} stroke="var(--surface)" strokeWidth={1.2} />
                <text textAnchor="middle" dy="3" fontSize={8} fontWeight={700} fill="var(--color-on-fill)">
                  {p.person.name.slice(0, 1).toUpperCase()}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
      <button
        type="button"
        onClick={reset}
        className="absolute right-2 bottom-2 min-h-11 rounded-full bg-sunken px-4 text-sub font-semibold"
      >
        Fit
      </button>
    </div>
  );
}
