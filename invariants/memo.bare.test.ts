import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { hasPayload, isBareAction, isKnown, parseMemo } from "./memo.ts";

describe("isBareAction", () => {
  it("is true for stake and false for stake:1", () => {
    const bare = parseMemo("stake");
    assert.equal(isKnown(bare), true);
    assert.equal(isBareAction(bare), true);
    assert.equal(hasPayload(bare), false);
    const withPayload = parseMemo("stake:1");
    assert.equal(isBareAction(withPayload), false);
    assert.equal(hasPayload(withPayload), true);
  });
});
