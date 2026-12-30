# Transfer memo action router

Educational grammar for dapp transfer memos: `action` or `action:payload`. Soft `parseMemo` vs hard `requireKnown`. Known actions include blend, stake, unstake, claim, vote. Composition desk one-shots keyed claim payloads.

`64` emoji are `128` JavaScript characters and exactly `256` bytes, so they fit. `65` are `260` bytes and do not. `129` letters of `é` are only `129` characters and still `258` bytes. [SIXTY-FOUR.md](SIXTY-FOUR.md).

Chain field size is **bytes**, not JS string length. [MEMO-BYTES.md](MEMO-BYTES.md) locks UTF-8 length (max **256**), refuses private-key shaped material, and reminds that a memo is never authorization.

The wallet payload is `buildTokenTransfer` in [TRANSFER.md](TRANSFER.md): `eosio.token::transfer`, 8-decimal quantity, no self-send. Routed grammar + AtomicMarket **`deposit`**: [ROUTED-TRANSFER.md](ROUTED-TRANSFER.md). Public message **without** moving tokens: [NULL-LOG.md](NULL-LOG.md) (`eosio.null` log shape — verify ABI). This repo still does not broadcast.

| Doc | Role |
| --- | --- |
| [EDUCATION.md](EDUCATION.md) | Beginner → masterclass |
| [MEMO-BYTES.md](MEMO-BYTES.md) | UTF-8 cap, secrets, `deposit` |
| [TRANSFER.md](TRANSFER.md) | Unsigned action a host wallet submits |
| [ROUTED-TRANSFER.md](ROUTED-TRANSFER.md) | Grammar memo + market deposit |
| [NULL-LOG.md](NULL-LOG.md) | Public memo without a token move |
| [WORKED-EXAMPLES.md](WORKED-EXAMPLES.md) | Parse / format tables |
| [SECURITY.md](SECURITY.md) | Injection and replay |
| [SOURCES.md](SOURCES.md) | docs.wax.io + pxmemo mirror |

**Official context:** token memos are opaque to eosio.token; **your** contract must parse. [docs.wax.io](https://docs.wax.io/) · [eosio.token](https://github.com/eosio/eosio.contracts).

```bash
npm test
```

MIT — Pixel Journey


## C++ Smart Contract (`contracts/src/px_memo_router.cpp`)

This repository now includes a compiling Antelope / WAX C++17 contract (`px_memo_router`) built deterministically in CI via `waxteam/cdt:v5.0.3wax02-v4.1.0`.

- **Status**: Educational example — not deployed on WAX mainnet and not audited.

### Actions & Invariants

- `configure(token_contract, token_symbol, paused)`: Pins the accepted token contract and symbol in a singleton.
- `on_transfer` (`[[eosio::on_notify("*::transfer")]]`):
  1. Ignores outgoing transfers (`from == get_self()`) and unrelated recipients (`to != get_self()`).
  2. Verifies `get_first_receiver() == cfg.token_contract` to block fake-token spoofing.
  3. Parses `<action>` or `<action>:<payload>` strictly (rejects empty memos, >256 bytes, NUL bytes, unknown actions, and out-of-charset payloads).
  4. Enforces one-shot anti-replay on `claim:<key>` via a `checksum256` secondary index (`byhash`).
- `clearroute(id)`: Reclaims RAM after a routed record is processed.

### Common Misconceptions

- **"A memo proves who authorized a secondary action."** False. A memo is untrusted user input attached to a transfer from `from`; never parse account names out of a memo as authorization without checking `from` or `require_auth`.
- **"Checking `quantity.symbol` prevents fake tokens."** False. Anyone can deploy a custom token contract with the same symbol `WAX` or `PXJ`. Always check `get_first_receiver() == expected_token_contract`.

### Read More

- [WAX Developer Docs — Smart Contracts](https://docs.wax.io/build/dapp-development/smart-contract-quickstart/)
- [Antelope Notification Handlers (`on_notify`)](https://docs.antelope.io/)
