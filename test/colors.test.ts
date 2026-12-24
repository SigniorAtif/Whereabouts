import assert from "node:assert/strict";
import { test } from "node:test";
import { subjectColors } from "../src/lib/colors";

const of = (...codes: string[]) => subjectColors(codes.map((course) => ({ course })));

test("subject colours: one each, whatever order the week comes in", () => {
  const c = of("OS", "DBMS", "OOPJ", "COA", "DM", "OS");
  assert.equal(c.size, 5);
  assert.equal(new Set(c.values()).size, 5);
  assert.deepEqual([...of("DM", "OS", "COA", "OOPJ", "DBMS")].sort(), [...c].sort());
});

test("subject colours: a lab matches its theory, only when that theory exists", () => {
  const c = of("OS", "OSL", "OS LAB", "OS(L)", "ML", "DM");
  assert.equal(c.get("OSL"), c.get("OS"));
  assert.equal(c.get("OS LAB"), c.get("OS"));
  assert.equal(c.get("OS(L)"), c.get("OS"));
  assert.notEqual(c.get("ML"), c.get("DM"));
});
