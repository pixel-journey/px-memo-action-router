import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isUnknown, parseMemo } from "./memo.ts";

describe("isUnknown", () => {
  it("is false for stake and true for an unrecognized verb", () => {
    assert.equal(isUnknown(parseMemo("stake:100")), false);
    assert.equal(isUnknown(parseMemo("blend")), false);
    assert.equal(isUnknown(parseMemo("airdrop")), true);
  });
});
