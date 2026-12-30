# 64 emoji fit. 65 do not.

A single emoji is two JavaScript characters and four UTF-8 bytes. `64` of them are `128` characters and exactly `256` bytes, so they fit. `65` are `260` bytes and do not.

| Text | Characters | Bytes | Fits |
| --- | --- | --- | --- |
| 64 `😀` | `128` | `256` | yes |
| 65 `😀` | `130` | `260` | no |
| 129 `é` | `129` | `258` | no |

`129` is well under `256` characters and still too long, because `é` is two UTF-8 bytes. A memo of `deposit` followed by a space is not the AtomicMarket deposit memo. The match is exact.

This file does not broadcast a transfer.
