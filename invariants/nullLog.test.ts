import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildNullLogAction, nullMemoIsPublic } from "./nullLog.ts";

describe("nullLog", () => {
  it("builds a public log and refuses secrets or empty text", () => {
    const ok = buildNullLogAction({
      actor: "alice",
      memo: "hello room",
    });
    assert.equal(ok.ok, true);
    if (ok.ok) {
      assert.equal(ok.actions[0].account, "eosio.null");
      assert.equal(ok.executed, false);
    }

    assert.equal(
      buildNullLogAction({
        actor: "alice",
        memo: "",
      }).ok
    , false);

    assert.equal(
      buildNullLogAction({
        actor: "alice",
        memo: "5KQwrPbwdL6PhXujxW37FSSQZ1JiwsST4cqQzDeyXtP79zkvFD3",
      }).ok
    , false);

    assert.equal(nullMemoIsPublic(), true);
  });
});
