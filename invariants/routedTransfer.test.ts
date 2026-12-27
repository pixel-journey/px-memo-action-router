import { describe, expect, it } from "vitest";
import {
  buildMarketDepositTransfer,
  buildRoutedTransfer,
  depositMemoIsNotAKnownAction,
} from "./routedTransfer";

describe("routedTransfer", () => {
  it("builds claim:payload transfer and deposit to atomicmarket", () => {
    const routed = buildRoutedTransfer({
      from: "alice",
      to: "dappcontract",
      quantity: "1.00000000 WAX",
      action: "claim",
      payload: "quest_1",
    });
    expect(routed.ok).toBe(true);
    if (routed.ok) {
      expect(routed.executed).toBe(false);
      expect(routed.memo).toBe("claim:quest_1");
      expect(routed.action.data.memo).toBe("claim:quest_1");
    }

    const dep = buildMarketDepositTransfer({
      from: "alice",
      quantity: "5.00000000 WAX",
    });
    expect(dep.ok).toBe(true);
    if (dep.ok) {
      expect(dep.action.data.to).toBe("atomicmarket");
      expect(dep.action.data.memo).toBe("deposit");
    }

    expect(
      buildRoutedTransfer({
        from: "alice",
        to: "alice",
        quantity: "1.00000000 WAX",
        action: "stake",
      }).ok
    ).toBe(false);

    expect(depositMemoIsNotAKnownAction()).toBe(true);
  });
});
