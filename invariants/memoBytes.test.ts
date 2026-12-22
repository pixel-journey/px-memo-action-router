import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CHAIN_MEMO_MAX_BYTES,
  fitsChainMemo,
  isAtomicMarketDepositMemo,
  memoIsNotAuthorization,
  refusesSecretMaterial,
  utf8ByteLength,
} from "./memoBytes.ts";

describe("memo bytes", () => {
  it("counts UTF-8 bytes and refuses secrets", () => {
    assert.equal(utf8ByteLength("stake"), 5);
    assert.equal(fitsChainMemo("a".repeat(CHAIN_MEMO_MAX_BYTES)), true);
    assert.equal(fitsChainMemo("a".repeat(CHAIN_MEMO_MAX_BYTES + 1)), false);

    // U+1F600 is four UTF-8 bytes; 65 of them exceed 256 bytes.
    const faces = "\u{1F600}".repeat(65);
    assert.equal(utf8ByteLength(faces), 260);
    assert.equal(fitsChainMemo(faces), false);
    assert.equal(faces.length < CHAIN_MEMO_MAX_BYTES, true);

    assert.equal(refusesSecretMaterial("stake:abc"), false);
    assert.equal(refusesSecretMaterial("private_key"), true);
    assert.equal(
      refusesSecretMaterial("5KQwrPbwdL6PhXujxW37FSSQZ1JiwsST4cqQzDeyXtP79zkvFD3"),
      true
    );
    assert.equal(
      refusesSecretMaterial("deadbeef".repeat(8)),
      true
    );
    assert.equal(memoIsNotAuthorization(), true);
    assert.equal(isAtomicMarketDepositMemo("deposit"), true);
    assert.equal(isAtomicMarketDepositMemo("Deposit"), false);
  });
});
