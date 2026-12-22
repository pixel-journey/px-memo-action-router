# Memo bytes vs characters

> **Trust:** `educational-reference`. `invariants/memoBytes.ts` does not broadcast.

The educational grammar in `memo.ts` treats length as **characters** so ASCII lessons stay simple. A real `eosio.token` transfer memo is limited by **bytes**. Multi-byte UTF-8 can pass a character check and still exceed the chain field.

Common cap for the memo field: **256 bytes**. Re-check the ABI you ship against.

## Locked scene

| Input | Result |
| --- | --- |
| `"stake"` | 5 bytes. Fits. |
| 256 × `"a"` | Fits. |
| 257 × `"a"` | Refused. |
| 65 × U+1F600 (grinning face) | **260** bytes, **65** characters. Character length is under 256; `fitsChainMemo` is false. |
| `"private_key"` | `refusesSecretMaterial` true. |
| WIF-shaped `5K…` string | Refused. On-chain forever is the wrong place for key material. |
| 64 hex chars | Refused as raw key-shaped blob. |
| `"deposit"` | AtomicMarket deposit memo. Not a `KNOWN_ACTIONS` verb. |

`memoIsNotAuthorization()` is always true. The transfer is authorized by keys and `require_auth` / notify rules, not by the memo text.

## When to call which helper

1. **Author a product memo** with `formatMemo` / `parseMemo` (ASCII grammar).
2. **Before pack**, run `fitsChainMemo`. If false, shorten or drop non-ASCII.
3. **Before pack**, run `refusesSecretMaterial`. If true, do not put that string on chain.
4. Still `require_auth` on the contract path. Never dispatch an inline action whose name is the user-typed memo.

## What this page will not claim

- That every token contract uses 256. Read the ABI.
- That the secret heuristic catches every leak.
- A live transfer.
