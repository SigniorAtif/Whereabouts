import assert from "node:assert/strict";
import { test } from "node:test";
import { pointOnSite } from "../src/campus/geometry";
import { cellCenter, locate, ROOMS } from "../src/campus/rooms";
import { BLOCKS } from "../src/campus/shape";

const numbers = (wing: string) => ROOMS.filter((r) => r.wing === wing).map((r) => Number(r.n)).sort((a, b) => a - b);

test("the plan has every room on the sign: A01-A18 and B01-B22", () => {
  assert.deepEqual(numbers("A"), Array.from({ length: 18 }, (_, i) => i + 1));
  assert.deepEqual(numbers("B"), Array.from({ length: 22 }, (_, i) => i + 1));
});

test("rooms sit inside the building and never overlap", () => {
  for (const r of ROOMS) {
    const e = 2;
    for (const [x, y] of [[r.x + e, r.y + e], [r.x + r.w - e, r.y + e], [r.x + e, r.y + r.h - e], [r.x + r.w - e, r.y + r.h - e], cellCenter(r)])
      assert.ok(pointOnSite([x, y], BLOCKS), `${r.wing}${r.n} leaves the building at ${x},${y}`);
    for (const o of ROOMS)
      if (o !== r)
        assert.ok(
          r.x + r.w <= o.x + 1 || o.x + o.w <= r.x + 1 || r.y + r.h <= o.y + 1 || o.y + o.h <= r.y + 1,
          `${r.wing}${r.n} overlaps ${o.wing}${o.n}`,
        );
  }
});

test("only rooms on the sign land on the map", () => {
  assert.equal(locate("C25-B222")?.onMap, true);
  assert.equal(locate("C25-A219")?.onMap, false);
  assert.equal(locate("C25-C201")?.onMap, false);
});
