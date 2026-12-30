# Transfer memo action router

Educational grammar for dapp transfer memos: `action` or `action:payload`. Soft `parseMemo` vs hard `requireKnown`. Known actions include blend, stake, unstake, claim, vote. Composition desk one-shots keyed claim payloads.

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
