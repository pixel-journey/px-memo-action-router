# Security — structured transfer memos

## Closed in tests

| Issue | Behavior |
| --- | --- |
| Empty / overlong / null byte | refused |
| Bad action/payload charset | refused |
| Unknown on hard path | `requireKnown` throws |
| Replay claim with payload | desk one-shot set |
| UTF-8 over 256 bytes | `fitsChainMemo` false (emoji can pass character length and still fail) |
| Private-key shaped memo | `refusesSecretMaterial` true |
| Memo as authorization | `memoIsNotAuthorization` is always true |

## Not closed (production)

| Concern | Guidance |
| --- | --- |
| Notify hygiene | `get_first_receiver`; ignore self-outbound |
| Auth | Independent of memo — always `require_auth` / notify rules |
| Inline actions | **Constants only** — never the user-typed action string |
| Bare `claim` vs keyed | Explicit product policy |
| Symbol check | Same parser must not route treasury and user deposits without it |
| Secret heuristic | Not a full scanner; do not put secrets in memos at all |

## Attack angles

1. Using the memo text as an Antelope action name.  
2. Treating the memo as authorization.  
3. Bare `claim` and `claim:id` counted as the same one-shot.  
4. Letting a DEX-style memo skip tax without a tested path.  
5. Trusting `to` from the transfer for a destination the memo also names.  
6. Shipping a character-length check only, then failing on multi-byte UTF-8.  
7. Putting key material in a memo because "it is only a memo."

## Honesty limits

Grammar only. No broadcast.

| Sibling | Distinction |
| --- | --- |
| [simple blend](https://github.com/pixel-journey/px-blend-simple-nft-to-nft) | Template multiset craft |
| [DEX tax](https://github.com/pixel-journey/px-token-dex-differentiated-tax) | Memo exemption is untested there |
| [ledger](https://github.com/pixel-journey/px-token-balance-ledger) | Balance conservation |

[docs.wax.io](https://docs.wax.io/).
