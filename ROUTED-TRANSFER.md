# Routed transfer and market deposit

> **Trust:** `educational-reference`. Builders do not broadcast.

| Builder | Memo | Typical `to` |
| --- | --- | --- |
| `buildRoutedTransfer` | `action` or `action:payload` from the lab grammar | Your dApp contract |
| `buildMarketDepositTransfer` | literal **`deposit`** | `atomicmarket` |
| `buildTokenTransfer` | any safe string ≤ 256 UTF-8 bytes | Arbitrary |

`deposit` is **not** in `KNOWN_ACTIONS`. Market deposit is a special case string AtomicMarket recognizes — [wax-atomic-markets-and-trading-interface](https://github.com/pixel-journey/wax-atomic-markets-and-trading-interface).

## Host submit

```ts
import { buildRoutedTransfer, buildMarketDepositTransfer } from "./invariants/routedTransfer";

const claim = buildRoutedTransfer({
  from: "alice",
  to: "dappcontract",
  quantity: "0.00000001 WAX",
  action: "claim",
  payload: "quest_1",
});
if (!claim.ok) throw new Error(claim.reason);
// await session.transact({ actions: [claim.action] });

const deposit = buildMarketDepositTransfer({
  from: "alice",
  quantity: "10.00000000 WAX",
});
if (!deposit.ok) throw new Error(deposit.reason);
// Often batched with purchasesale in the markets lab
```

Still: memo is **not** authorization (`memoIsNotAuthorization`). Self-transfer and key-shaped memos stay refused.

## What this page will not claim

- That the dApp contract implements `claim:quest_1`.
- Live AtomicMarket balance after deposit.
- A broadcast from this repository.
