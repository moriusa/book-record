import assert from "node:assert/strict";
import test from "node:test";
import { firstMilestones } from "../src/services/anniversaries.js";

const day = 86400000;
const midnight = Date.parse("2024-01-31T15:00:00Z"); // February 1 JST
const start = midnight + day - 1;

test("all ten first dates use the purchase instant then Japanese midnights, including leap year", () => {
  const periods = [{ start, end: start + 800 * day }];
  const expected = [1,30,100,180,270,365,450,540,630,730];
  const all = firstMilestones(periods,start + 799*day);
  assert.deepEqual([...all.keys()],expected);
  assert.equal(all.get(30), Date.parse("2024-02-29T15:00:00Z"));
  for (const n of expected) {
    const at = n === 1 ? start : midnight + (n-1)*day;
    assert.equal(all.get(n),at);
    assert.equal(firstMilestones(periods,at-1).has(n),false);
    assert.equal(firstMilestones(periods,at).has(n),true);
    assert.equal(firstMilestones([{ start, end: at }],at).has(n),false);
  }
});

test("overlaps and touching renewals count once, a millisecond lapse resets without overwriting", () => {
  const next = midnight + 200 * day;
  const now = next + 400 * day;
  const run = [
    {start: next - 19*day, end: next},
    {start, end: next - 19*day},
    {start: start+day, end: start+4*day},
  ];
  assert.ok(firstMilestones([...run,{start:next,end:now}],now).has(540));
  const gap = firstMilestones([...run,{start:next+1,end:now}],now);
  assert.equal(gap.get(1),start);
  assert.equal(gap.get(180),midnight+179*day);
  assert.equal(gap.get(270),next+269*day);
  assert.equal(gap.has(450),false);
});
