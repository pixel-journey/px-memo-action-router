/**
 * Educational eosio.null::log (or similar null sink) for public memo text.
 * Does not broadcast. Does not move tokens.
 *
 * Use when the goal is an on-chain message without a token transfer.
 * Memo still has the 256-byte lab cap and still refuses key-shaped text.
 */

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const KEY =
  /PVT_|BEGIN (EC |RSA )?PRIVATE KEY|^5[HJK][1-9A-HJ-NP-Za-km-z]{49}$/i;

function utf8Bytes(s: string): number {
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(s).length;
  }
  return [...s].length;
}

export function buildNullLogAction(input: {
  actor: string;
  memo: string;
  /** Some deployments use `log`; host must match the live ABI. */
  actionName?: string;
  nullAccount?: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; actions: ChainAction[]; executed: false; notes: string[] } {
  const nullAccount = input.nullAccount ?? "eosio.null";
  const actionName = input.actionName ?? "log";
  if (!NAME.test(input.actor) || !NAME.test(nullAccount)) {
    return { ok: false, reason: "actor and null account must be Antelope names" };
  }
  if (KEY.test(input.memo)) {
    return { ok: false, reason: "memo must not look like a private key" };
  }
  if (utf8Bytes(input.memo) > 256) {
    return { ok: false, reason: "memo must be ≤ 256 UTF-8 bytes" };
  }
  if (input.memo.trim().length === 0) {
    return { ok: false, reason: "empty memo refused for a public log" };
  }

  return {
    ok: true,
    executed: false,
    notes: [
      "Not a token transfer. Not authorization.",
      "Confirm the null account ABI on the chain you target before submit.",
    ],
    actions: [
      {
        account: nullAccount,
        name: actionName,
        authorization: [{ actor: input.actor, permission: input.permission ?? "active" }],
        data: {
          memo: input.memo,
        },
      },
    ],
  };
}

/** A memo on a null action is still public chain data. */
export function nullMemoIsPublic(): true {
  return true;
}
