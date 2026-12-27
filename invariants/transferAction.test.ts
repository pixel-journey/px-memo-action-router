import { describe, expect, it } from "vitest";
import { buildTokenTransfer, transferAuthIsTheKey } from "./transferAction";

describe("token transfer action", () => {
  it("builds eosio.token::transfer and refuses a bad memo", () => {
    const ok = buildTokenTransfer({
      from: "alice",
      to: "bob",
      quantity: "1.00000000 WAX",
      memo: "stake",
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.executed).toBe(false);
      expect(ok.action.account).toBe("eosio.token");
      expect(ok.action.name).toBe("transfer");
    }
    expect(buildTokenTransfer({ from: "alice", to: "alice", quantity: "1.00000000 WAX" }).ok).toBe(false);
    expect(buildTokenTransfer({ from: "alice", to: "bob", quantity: "1 WAX" }).ok).toBe(false);
    expect(
      buildTokenTransfer({ from: "alice", to: "bob", quantity: "1.00000000 WAX", memo: "private_key" }).ok
    ).toBe(false);
    expect(transferAuthIsTheKey()).toBe(true);
  });
});
