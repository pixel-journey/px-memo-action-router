/**
 * Chain transfer memos are limited by **bytes**, not JS string length.
 * eosio.token-style memos commonly allow 256 bytes. Multi-byte UTF-8
 * (emoji, non-Latin scripts) can pass a character check and still exceed
 * the chain field. This file does not broadcast.
 *
 * parseMemo in memo.ts still uses character length for the educational
 * ASCII grammar. Call fitsChainMemo before you pack a real transfer.
 */

export const CHAIN_MEMO_MAX_BYTES = 256;

export function utf8ByteLength(memo: string): number {
  if (typeof memo !== "string") throw new Error("memo must be a string");
  return new TextEncoder().encode(memo).length;
}

export function fitsChainMemo(memo: string): boolean {
  return utf8ByteLength(memo) <= CHAIN_MEMO_MAX_BYTES;
}

/**
 * Heuristic refuse for material that must never sit in a public memo.
 * A memo is on-chain forever. This is not a full secret scanner.
 */
export function refusesSecretMaterial(memo: string): boolean {
  if (typeof memo !== "string") return true;
  // Common WIF-shaped mainnet private key prefix patterns (length ~51).
  if (/\b5[HJK][1-9A-HJ-NP-Za-km-z]{49}\b/.test(memo)) return true;
  if (/BEGIN [A-Z ]*PRIVATE KEY/.test(memo)) return true;
  if (/private[_ -]?key/i.test(memo)) return true;
  // Long hex blobs that look like raw key material (32+ bytes as hex).
  if (/(?:^|[^0-9a-f])[0-9a-f]{64,}(?:[^0-9a-f]|$)/i.test(memo)) return true;
  return false;
}

/** The memo never authorizes the transfer. require_auth still does. */
export function memoIsNotAuthorization(): true {
  return true;
}

/**
 * AtomicMarket deposit uses the literal memo "deposit" on eosio.token::transfer.
 * That string is not a grammar action in this lab's KNOWN_ACTIONS list.
 */
export function isAtomicMarketDepositMemo(memo: string): boolean {
  return memo === "deposit";
}
