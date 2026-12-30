import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildTokenTransfer, transferAuthIsTheKey } from "./transferAction.ts";

describe("token transfer action", () => {
  it("builds eosio.token::transfer and refuses a bad memo", () => {
    const ok = buildTokenTransfer({
      from: "alice",
      to: "bob",
      quantity: "1.00000000 WAX",
      memo: "stake",
    });
    assert.equal(ok.ok, true);
    if (ok.ok) {
      assert.equal(ok.executed, false);
      assert.equal(ok.action.account, "eosio.token");
      assert.equal(ok.action.name, "transfer");
    }
    assert.equal(buildTokenTransfer({ from: "alice", to: "alice", quantity: "1.00000000 WAX" }).ok, false);
    assert.equal(buildTokenTransfer({ from: "alice", to: "bob", quantity: "1 WAX" }).ok, false);
    assert.equal(
      buildTokenTransfer({ from: "alice", to: "bob", quantity: "1.00000000 WAX", memo: "private_key" }).ok
    , false);
    assert.equal(transferAuthIsTheKey(), true);
  });
});
