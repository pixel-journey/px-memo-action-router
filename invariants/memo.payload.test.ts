import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { hasPayload, parseMemo } from "./memo.ts";

describe("hasPayload", () => {
  it("is false for action-only and true with payload", () => {
    assert.equal(hasPayload(parseMemo("stake")), false);
    assert.equal(hasPayload(parseMemo("stake:template.42")), true);
  });
});
