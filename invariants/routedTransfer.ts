/**
 * Combine memo grammar with unsigned eosio.token::transfer.
 * Does not broadcast. Does not check balances.
 */

import { formatMemo, type KnownAction } from "./memo.ts";
import {
  fitsChainMemo,
  isAtomicMarketDepositMemo,
  refusesSecretMaterial,
} from "./memoBytes.ts";
import { buildTokenTransfer, type ChainAction } from "./transferAction.ts";

export function buildRoutedTransfer(input: {
  from: string;
  to: string;
  quantity: string;
  action: KnownAction;
  payload?: string | null;
  contract?: string;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction; executed: false; memo: string } {
  let memo: string;
  try {
    memo = formatMemo(input.action, input.payload);
  } catch (e) {
    return { ok: false, reason: e instanceof Error ? e.message : "bad memo" };
  }
  if (!fitsChainMemo(memo)) return { ok: false, reason: "memo exceeds 256 UTF-8 bytes" };
  if (refusesSecretMaterial(memo)) return { ok: false, reason: "memo looks like key material" };

  const built = buildTokenTransfer({
    from: input.from,
    to: input.to,
    quantity: input.quantity,
    memo,
    contract: input.contract,
    permission: input.permission,
  });
  if (!built.ok) return built;
  return { ok: true, action: built.action, executed: false, memo };
}

/**
 * AtomicMarket deposit path: transfer WAX (or accepted token) to atomicmarket
 * with the literal memo "deposit". Not a KNOWN_ACTIONS grammar verb.
 */
export function buildMarketDepositTransfer(input: {
  from: string;
  quantity: string;
  /** Default atomicmarket */
  marketAccount?: string;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction; executed: false } {
  const to = input.marketAccount ?? "atomicmarket";
  const memo = "deposit";
  if (!isAtomicMarketDepositMemo(memo)) {
    return { ok: false, reason: "internal: deposit memo constant drifted" };
  }
  return buildTokenTransfer({
    from: input.from,
    to,
    quantity: input.quantity,
    memo,
    permission: input.permission,
  });
}

/** deposit memo is not claim/blend and not authorization. */
export function depositMemoIsNotAKnownAction(): true {
  return true;
}
