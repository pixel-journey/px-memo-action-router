import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isBareAction, isClaimAction, parseMemo } from "./memo.ts";

describe("isClaimAction", () => {
  it("is true for claim and claim:id", () => {
    const bare = parseMemo("claim");
    assert.equal(isClaimAction(bare), true);
    assert.equal(isBareAction(bare), true);
    const withPayload = parseMemo("claim:42");
    assert.equal(isClaimAction(withPayload), true);
    assert.equal(isBareAction(withPayload), false);
    assert.equal(isClaimAction(parseMemo("stake")), false);
  });
});
