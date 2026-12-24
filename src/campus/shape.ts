// Campus 25 footprint, in plan units (1 unit = 1 px of a Google Maps tile, ~0.45 m).
// Blocks A and B: read off the "Block A & B, 2nd floor" sign in the building, with
// the photo's perspective taken out. Its scale and position come from the map
// tile, which it matches to within a few units. Block C (dome court, library, SW
// hexagon) isn't on that sign: it is placed by eye from the satellite view.
// Rooms are in rooms.json, made from the same sign by scripts/gen-rooms.ts.

export type Pt = readonly [number, number];
export type Poly = readonly Pt[];

export interface Block {
  id: string;
  outline: Poly;
  holes: Poly[];
}

const SIGN_SCALE = 0.3732;
const round = (v: number) => Math.round(v * 10) / 10;
/** Straightened sign photo (px) to plan units. */
export const fromSign = (x: number, y: number): Pt => [round(60 + (x - 320) * SIGN_SCALE), round(72 + (y - 220) * SIGN_SCALE)];
const sign = (pts: Poly): Poly => pts.map(([x, y]) => fromSign(x, y));

/** Blocks A and B, clockwise from A's north-west toilets. */
const AB_OUTLINE = sign([
  [390, 225], [512, 225], [512, 310], [538, 338], [985, 338], [1007, 315], [1007, 230], [1130, 230], [1130, 342], [1040, 342],
  [1008, 372], [1008, 565], [1108, 565], [1108, 832], [1145, 832], [1145, 655], [1405, 655], [1405, 830], [1440, 830], [1440, 695],
  [1550, 695], [1580, 665], [1580, 585], [1692, 585], [1692, 700], [1600, 700], [1577, 722], [1577, 915], [2015, 915], [2043, 890],
  [2043, 795], [2165, 795], [2165, 917], [2065, 917], [2036, 943], [2036, 1045], [2180, 1045], [2180, 1185], [2230, 1185], [2230, 1458],
  [2275, 1503], [2345, 1503], [2345, 1620], [2225, 1620], [2225, 1518], [2200, 1493], [2180, 1493], [2180, 1585], [2036, 1585], [2036, 1670],
  [1851, 1670], [1851, 1760], [1667, 1760], [1667, 1630], [1533, 1630], [1533, 1232], [1393, 1232], [1393, 1057], [1533, 1057], [1533, 1008],
  [1493, 1008], [1482, 985], [1422, 925], [1405, 915], [1405, 875], [1360, 875], [1360, 1010], [1187, 1010], [1187, 875], [1143, 875],
  [1143, 915], [1120, 925], [1060, 985], [1048, 1008], [1008, 1008], [1008, 1058], [1147, 1058], [1147, 1233], [960, 1233], [960, 1052],
  [877, 1052], [877, 1185], [695, 1185], [695, 1143], [670, 1143], [647, 1165], [647, 1260], [525, 1260], [525, 1150], [622, 1150],
  [650, 1122], [650, 1097], [518, 1097], [518, 1007], [380, 1007], [380, 870], [320, 870], [320, 602], [375, 602], [375, 460], [515, 460],
  [515, 365], [485, 335], [390, 335],
]);

/** The two open courts, each pinched by the big rooms either side. */
const AB_HOLES: Poly[] = [
  sign([
    [558, 602], [598, 602], [610, 585], [670, 530], [693, 510], [693, 564], [963, 564], [963, 655], [828, 655], [828, 832], [963, 832],
    [963, 920], [695, 920], [695, 967], [675, 955], [598, 872], [558, 872], [558, 830], [698, 830], [698, 652], [558, 652],
  ]),
  sign([
    [1577, 1140], [1852, 1140], [1852, 1090], [1875, 1105], [1930, 1160], [1948, 1182], [1988, 1182], [1988, 1235], [1848, 1235],
    [1848, 1410], [1988, 1410], [1988, 1450], [1948, 1450], [1930, 1475], [1875, 1533], [1850, 1545], [1850, 1495], [1577, 1495],
    [1577, 1410], [1712, 1410], [1712, 1235], [1577, 1235],
  ]),
];

export const STAIRS: Poly[] = [
  sign([[555, 530], [620, 473], [693, 473], [693, 510], [670, 530], [610, 585], [598, 602], [555, 602]]),
  sign([[555, 872], [598, 872], [675, 955], [693, 967], [693, 1007], [622, 1007], [555, 945]]),
  sign([[1008, 937], [1072, 875], [1143, 875], [1143, 915], [1120, 925], [1060, 985], [1048, 1008], [1008, 1008]]),
  sign([[1405, 875], [1472, 875], [1533, 937], [1533, 1008], [1493, 1008], [1482, 985], [1422, 925], [1405, 915]]),
  sign([[1852, 1050], [1925, 1050], [1988, 1110], [1988, 1182], [1948, 1182], [1930, 1160], [1875, 1105], [1852, 1090]]),
  sign([[1988, 1450], [1988, 1523], [1925, 1585], [1852, 1585], [1852, 1545], [1875, 1533], [1930, 1475], [1948, 1450]]),
];

const box = (label: string, x0: number, y0: number, x1: number, y1: number) => {
  const [x, y] = fromSign(x0, y0);
  const [r, b] = fromSign(x1, y1);
  return { label, x, y, w: round(r - x), h: round(b - y) };
};
/** The one by A217 has no name on the sign. */
export const TOILETS = [
  box("Ladies", 390, 225, 512, 335),
  box("Gents", 1007, 230, 1130, 342),
  box("Gents", 525, 1150, 647, 1260),
  box("Toilet", 830, 920, 963, 1008),
  box("Ladies", 1580, 585, 1692, 700),
  box("Gents", 2043, 795, 2165, 917),
  box("Ladies", 2225, 1503, 2345, 1620),
];

const C_OUTLINE: Poly = [
  [298.8, 450], [512.7, 450], [512.7, 598], [529, 598], [529, 705], [271, 705], [271, 592], [236, 592], [230, 650], [241, 675], [230, 705],
  [148, 710], [96, 690], [45, 650], [40, 550], [81, 530], [101, 500], [148, 490], [230, 515], [236, 552], [298.8, 552],
];

/** Open court around the star-roofed pavilion. */
const DOME_COURT: Poly = [[318, 480], [500, 480], [500, 570], [318, 570]];

export const BLOCKS: Block[] = [
  { id: "ab", outline: AB_OUTLINE, holes: AB_HOLES },
  { id: "c", outline: C_OUTLINE, holes: [DOME_COURT] },
];

/** Block letters, where the sign prints them. */
export const BLOCK_LABELS: { text: string; at: Pt }[] = [
  { text: "A", at: fromSign(763, 742) },
  { text: "B", at: fromSign(1780, 1322) },
  { text: "C", at: [400, 640] },
];

/** The star-roofed pavilion standing in the dome court. */
export const DOME = { cx: 412, cy: 525, r: 40, points: 10 } as const;

/** Whole-site bounds, used to centre the plan. */
export const BOUNDS = (() => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const b of BLOCKS)
    for (const [x, y] of b.outline) {
      x0 = Math.min(x0, x); y0 = Math.min(y0, y);
      x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
  return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
})();

/** Floors as numbered in room codes: A012 is floor 0, A218 is floor 2. */
export const FLOORS = [0, 1, 2, 3] as const;
export type Floor = (typeof FLOORS)[number];

export const floorName = (f: number) => (f === 0 ? "Ground" : `Floor ${f}`);
export const floorShort = (f: number) => (f === 0 ? "G" : `F${f}`);
