import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isKnown, isUnknown, parseMemo } from "./memo.ts";

describe("isKnown", () => {
  it("is true for stake:100 and false for airdrop", () => {
    const stake = parseMemo("stake:100");
    assert.equal(isKnown(stake), true);
    assert.equal(isUnknown(stake), false);
    const drop = parseMemo("airdrop");
    assert.equal(isKnown(drop), false);
    assert.equal(isUnknown(drop), true);
  });
});
