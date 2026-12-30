import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildMarketDepositTransfer,
  buildRoutedTransfer,
  depositMemoIsNotAKnownAction,
} from "./routedTransfer.ts";

describe("routedTransfer", () => {
  it("builds claim:payload transfer and deposit to atomicmarket", () => {
    const routed = buildRoutedTransfer({
      from: "alice",
      to: "dappcontract",
      quantity: "1.00000000 WAX",
      action: "claim",
      payload: "quest_1",
    });
    assert.equal(routed.ok, true);
    if (routed.ok) {
      assert.equal(routed.executed, false);
      assert.equal(routed.memo, "claim:quest_1");
      assert.equal(routed.action.data.memo, "claim:quest_1");
    }

    const dep = buildMarketDepositTransfer({
      from: "alice",
      quantity: "5.00000000 WAX",
    });
    assert.equal(dep.ok, true);
    if (dep.ok) {
      assert.equal(dep.action.data.to, "atomicmarket");
      assert.equal(dep.action.data.memo, "deposit");
    }

    assert.equal(
      buildRoutedTransfer({
        from: "alice",
        to: "alice",
        quantity: "1.00000000 WAX",
        action: "stake",
      }).ok
    , false);

    assert.equal(depositMemoIsNotAKnownAction(), true);
  });
});
