import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { fitsChainMemo, isAtomicMarketDepositMemo, utf8ByteLength } from "./memoBytes.ts";

describe("64 emoji fit and 65 do not", () => {
  it("keeps 256 bytes and refuses 129 two-byte letters", () => {
    const sixtyFour = "\u{1F600}".repeat(64);
    const sixtyFive = "\u{1F600}".repeat(65);
    assert.equal(sixtyFour.length, 128);
    assert.equal(utf8ByteLength(sixtyFour), 256);
    assert.equal(fitsChainMemo(sixtyFour), true);
    assert.equal(utf8ByteLength(sixtyFive), 260);
    assert.equal(fitsChainMemo(sixtyFive), false);

    const letters = "é".repeat(129);
    assert.equal(letters.length, 129);
    assert.equal(utf8ByteLength(letters), 258);
    assert.equal(fitsChainMemo(letters), false);
    assert.equal(isAtomicMarketDepositMemo("deposit "), false);
  });
});
