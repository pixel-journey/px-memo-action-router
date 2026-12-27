# Submit a token transfer

> **Trust:** `educational-reference`. `invariants/transferAction.ts` does not broadcast and does not read a balance.

`buildTokenTransfer` returns one action:

| Field | Rule |
| --- | --- |
| `account` | `eosio.token` unless you pass another contract |
| `name` | `transfer` |
| `from` / `to` | Different Antelope names. `from` signs. |
| `quantity` | Positive `digits.8digits SYMBOL` (WAX is 8). Re-check other tokens. |
| `memo` | ≤ 256 UTF-8 bytes. Secrets refused. Memo is **not** authorization. |

`executed` is always **false**.

## Host submit

```ts
import { buildTokenTransfer } from "./invariants/transferAction";

const built = buildTokenTransfer({
  from: "alice",
  to: "bob",
  quantity: "1.00000000 WAX",
  memo: "stake",
});
if (!built.ok) throw new Error(built.reason);

const result = await session.transact({ actions: [built.action] });
```

`session` is the user's wallet. Do not pass a private key into this package. Refresh TAPOS before pack. `accepted` is not irreversible.

Memo grammar stays in [MEMO-BYTES.md](MEMO-BYTES.md). A memo of `deposit` is how AtomicMarket credits a balance; it is still just a transfer.

## What this page will not claim

- That the sender holds the quantity.
- That every token uses 8 decimals or a 256-byte memo. Read that token's ABI.
- A broadcast from this repository.
