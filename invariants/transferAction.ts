/**
 * Unsigned eosio.token::transfer a wallet can submit.
 * Does not broadcast. Does not check the sender's balance.
 *
 * Contract defaults to eosio.token. Pass another token contract when
 * the symbol is not WAX. Quantity precision must match that token's
 * stat table — this helper only accepts 8 decimals, which is WAX.
 */

import { fitsChainMemo, refusesSecretMaterial } from "./memoBytes.ts";

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const QTY = /^[0-9]+\.[0-9]{8} [A-Z]{1,7}$/;

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

export function buildTokenTransfer(input: {
  from: string;
  to: string;
  quantity: string;
  memo?: string;
  /** Token contract. WAX system token is eosio.token. */
  contract?: string;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction; executed: false } {
  const contract = input.contract ?? "eosio.token";
  if (!NAME.test(input.from) || !NAME.test(input.to) || !NAME.test(contract)) {
    return { ok: false, reason: "from, to, and contract must be Antelope names" };
  }
  if (input.from === input.to) return { ok: false, reason: "cannot transfer to self" };
  if (!QTY.test(input.quantity) || input.quantity.startsWith("0.00000000")) {
    return { ok: false, reason: "quantity must be a positive 8-decimal symbol string" };
  }
  const memo = input.memo ?? "";
  if (!fitsChainMemo(memo)) return { ok: false, reason: "memo exceeds 256 UTF-8 bytes" };
  if (refusesSecretMaterial(memo)) return { ok: false, reason: "memo looks like key material" };

  return {
    ok: true,
    executed: false,
    action: {
      account: contract,
      name: "transfer",
      authorization: [{ actor: input.from, permission: input.permission ?? "active" }],
      data: {
        from: input.from,
        to: input.to,
        quantity: input.quantity,
        memo,
      },
    },
  };
}

/** The memo string does not replace require_auth on from. */
export function transferAuthIsTheKey(): true {
  return true;
}
