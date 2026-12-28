import test from "node:test";
import assert from "node:assert/strict";
import { membershipDisplay, statusLabels } from "../src/lib/membership.ts";

const now = 1900000000000;
const listLimits = { lists: 3, books: 30 };
const base = {
  account: "reader",
  available: true,
  state: "active",
  product: "jp.tsumihon.ios.dev.study.monthly",
  until: now / 1000 + 10,
  listLimits,
};

test("Web restricts paid views by state, plan and expiry", () => {
  for (const state of Object.keys(statusLabels)) {
    for (const plan of ["monthly", "yearly"]) {
      const product = "jp.tsumihon.ios.dev.study." + plan;
      const value = membershipDisplay({ ...base, state, product }, now);
      assert.equal(value.paid, ["active", "ending", "grace"].includes(state));
      assert.deepEqual(value.limits, value.paid ? undefined : listLimits);
    }
  }
  assert.equal(membershipDisplay(base, base.until * 1000).paid, false);
  assert.equal(
    membershipDisplay({ ...base, product: "other" }, now).paid,
    false,
  );
});

test("Web ignores milliseconds, missing session and paused store", () => {
  for (const until of [now + 1000, 1.5, undefined, null, "1900000010"]) {
    const display = membershipDisplay({ ...base, until }, now);
    assert.equal(display.paid, false);
    assert.equal(display.until, undefined);
  }
  for (const data of [undefined, { ...base, available: false }]) {
    assert.equal(membershipDisplay(data, now).paid, false);
    assert.equal(membershipDisplay(data, now).limits, undefined);
  }
});
