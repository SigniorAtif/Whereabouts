// Writes src/campus/rooms.json: one floor's rooms, shared by every floor (A012 sits
// under A112 and A212). Run with `pnpm rooms`.
//
// Read off the "Block A & B, 2nd floor" sign: each row is a room's wing, number and
// left, top, right, bottom on the straightened photo. Other floors are assumed to
// match. Small fixes can also be made in /dev/rooms, which writes the same shape.
import { writeFileSync } from "node:fs";
import { fromSign } from "../src/campus/shape";

const SIGN: [wing: string, n: string, x0: number, y0: number, x1: number, y1: number][] = [
  ["A", "01", 380, 915, 518, 1007],
  ["A", "02", 320, 737, 518, 870],
  ["A", "03", 558, 652, 698, 830],
  ["A", "04", 320, 602, 518, 737],
  ["A", "05", 375, 460, 515, 562],
  ["A", "06", 555, 340, 693, 432],
  ["A", "07", 693, 340, 828, 432],
  ["A", "08", 693, 473, 828, 564],
  ["A", "09", 828, 340, 963, 432],
  ["A", "10", 828, 473, 963, 564],
  ["A", "11", 1008, 565, 1105, 700],
  ["A", "12", 828, 655, 963, 832],
  ["A", "13", 1008, 700, 1105, 832],
  ["A", "14", 1008, 1058, 1147, 1143],
  ["A", "15", 1008, 1143, 1147, 1233],
  ["A", "16", 787, 1052, 877, 1185],
  ["A", "17", 695, 920, 830, 1008],
  ["A", "18", 695, 1052, 787, 1185],
  ["B", "01", 2036, 1493, 2180, 1585],
  ["B", "02", 2030, 1318, 2230, 1450],
  ["B", "03", 1848, 1235, 1988, 1410],
  ["B", "04", 2030, 1185, 2230, 1318],
  ["B", "05", 2036, 1045, 2180, 1138],
  ["B", "06", 1852, 915, 1990, 1008],
  ["B", "07", 1711, 915, 1852, 1008],
  ["B", "08", 1711, 1050, 1852, 1140],
  ["B", "09", 1577, 915, 1711, 1008],
  ["B", "10", 1577, 1050, 1711, 1140],
  ["B", "11", 1440, 695, 1535, 830],
  ["B", "12", 1274, 655, 1405, 835],
  ["B", "13", 1274, 875, 1360, 1010],
  ["B", "14", 1145, 655, 1274, 835],
  ["B", "15", 1187, 875, 1274, 1010],
  ["B", "16", 1393, 1057, 1533, 1142],
  ["B", "17", 1393, 1142, 1533, 1230],
  ["B", "18", 1577, 1235, 1712, 1410],
  ["B", "19", 1577, 1495, 1711, 1585],
  ["B", "20", 1667, 1628, 1754, 1760],
  ["B", "21", 1711, 1495, 1850, 1585],
  ["B", "22", 1754, 1628, 1851, 1760],
];

const r1 = (v: number) => Math.round(v * 10) / 10;
const rooms = SIGN.map(([wing, n, x0, y0, x1, y1]) => {
  const [x, y] = fromSign(x0, y0);
  const [r, b] = fromSign(x1, y1);
  return { n, wing, x, y, w: r1(r - x), h: r1(b - y) };
});

writeFileSync(
  new URL("../src/campus/rooms.json", import.meta.url),
  JSON.stringify({ version: 2, generated: false, rooms }, null, 0).replace(/},{/g, "},\n{") + "\n",
);
console.log(`rooms: ${rooms.length}`);
