# Public memo without a token move

> **Trust:** `educational-reference`. `invariants/nullLog.ts` does not broadcast.

When the product need is an **on-chain message** (chat, announcement, room id) and not a payment, prefer a null-sink action over a zero-quantity transfer.

| Rule | Result |
| --- | --- |
| Account | Teaching default `eosio.null` — **verify ABI** on your chain |
| Action | Teaching default `log` — host may override |
| Memo | 1–256 UTF-8 bytes, not key-shaped, not empty |
| Value | No tokens move |

```ts
const built = buildNullLogAction({
  actor: "alice",
  memo: "room:general hello",
});
```

Token grammar for dapp routers stays in [ROUTED-TRANSFER.md](ROUTED-TRANSFER.md). Byte rules stay in [MEMO-BYTES.md](MEMO-BYTES.md).

## What this page will not claim

- That every Antelope chain ships `eosio.null::log` with a `memo` field.
- That a null log is private.
- A broadcast from this repository.
