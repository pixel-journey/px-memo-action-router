import { describe, expect, it } from "vitest";
import { buildNullLogAction, nullMemoIsPublic } from "./nullLog";

describe("nullLog", () => {
  it("builds a public log and refuses secrets or empty text", () => {
    const ok = buildNullLogAction({
      actor: "alice",
      memo: "hello room",
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.actions[0].account).toBe("eosio.null");
      expect(ok.executed).toBe(false);
    }

    expect(
      buildNullLogAction({
        actor: "alice",
        memo: "",
      }).ok
    ).toBe(false);

    expect(
      buildNullLogAction({
        actor: "alice",
        memo: "5KQwrPbwdL6PhXujxW37FSSQZ1JiwsST4cqQzDeyXtP79zkvFD3",
      }).ok
    ).toBe(false);

    expect(nullMemoIsPublic()).toBe(true);
  });
});
