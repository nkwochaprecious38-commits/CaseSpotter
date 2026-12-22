import { test } from "node:test";
import assert from "node:assert/strict";
import { valuate } from "../lib/money.ts";
import { findConflicts } from "../lib/conflicts.ts";

test("valuation is exact", () => {
  assert.deepEqual(
    valuate({ class_size: 1000, damages_per_member_cents: 25000, win_probability_pct: 40, fee_pct: 33, estimated_costs_cents: 500000 }),
    { gross: 25000000, expected: 10000000, fees: 3300000, net: 2800000 },
  );
});
test("conflicts ignore suffixes and partial words", () => {
  const parties = [{ name: "Acme Corp." }, { name: "Ace" }, { name: "Beta LLC" }];
  assert.deepEqual(findConflicts("Acme Holdings, Inc.", parties).map((p) => p.name), ["Acme Corp."]);
  assert.deepEqual(findConflicts("", parties), []);
});
