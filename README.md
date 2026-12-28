# RPC Wire Size — what JSON-RPC actually costs on the wire

Companion code for **Episode 3** of *Understanding RPC* — a 6-part deep dive into the RPC layer every dApp, wallet, and indexer uses to talk to a blockchain.

This is the little measurement script from the video. It takes one realistic Ethereum block payload, shapes it as **verbose REST-style JSON** and as **compact JSON-RPC**, and measures what each actually costs:

- **raw bytes** on the wire
- **gzipped bytes** (what most providers actually send)
- **`JSON.parse` cost** — and what that adds up to at provider / indexer scale

▶️ **Watch the video:** [The Complete Guide to RPC for Web3 Developers (Ep. 3)](https://youtu.be/ylTSxxGgPPk)

🎙️ **Full series:** [Understanding RPC playlist](https://www.youtube.com/playlist?list=PL66mrrQHvPpELl18nsUK3pt3Osqu47cZP)

---

## Run it

Requires **Node.js ≥ 18** (built-in `zlib` + ESM, no dependencies).

```bash
node wire-size/measure.js
# or
npm run measure
```

You'll get something like:

```
Same block payload (1 header + 8 transactions), three ways:

  REST-style verbose JSON    raw   6,825 bytes   gzipped  2,534 bytes
  JSON-RPC (compact)         raw   6,129 bytes   gzipped  2,484 bytes
  Protobuf (cited)               ~ 1,850 bytes   (ESTIMATE — not measured here)

  JSON.parse cost (avg over 100,000 iterations):
  REST-style verbose JSON    5.2 µs/parse
  JSON-RPC (compact)         5.0 µs/parse

  At 5,000,000 of these calls/min, JSON-RPC parsing alone ≈ 25.2 sec of CPU/min
  ...
```

The payload is synthetic but **deterministic** (so your numbers match) and **high-entropy** (so it compresses like real chain data).

## What's measured vs. cited

- **The two JSON rows are real** — raw + gzipped sizes and parse timing, reproducible on your machine.
- **The Protobuf row is a clearly-labeled estimate**, not a benchmark. Implementing a binary format honestly is its own deep-dive, outside this series; it's here only to show the direction.

## Files

```
wire-size/
  payloads.js   one synthetic Ethereum block, shaped two ways (verbose REST vs compact JSON-RPC)
  measure.js    raw + gzip sizes, JSON.parse timing, the cited Protobuf line
```

## The series

**Understanding RPC** is a 6-episode series: [watch the playlist](https://www.youtube.com/playlist?list=PL66mrrQHvPpELl18nsUK3pt3Osqu47cZP).

| Episode | Video | Code |
|---|---|---|
| 1. What RPC is, and where it came from | [Watch](https://youtu.be/ZBOSUE9a5hI) | — |
| 2. Build your own JSON-RPC server | [Watch](https://youtu.be/_eIXiZ4Ian4) | [build-your-own-rpc](https://github.com/jesperkristensen58/build-your-own-rpc) |
| **3. JSON-RPC vs gRPC vs REST vs WebSocket** | [Watch](https://youtu.be/ylTSxxGgPPk) | this repo |
| 4. Talk to Ethereum mainnet by hand | [Watch](https://youtu.be/eKruNL0CofA) | [eth-rpc-by-hand](https://github.com/jesperkristensen58/eth-rpc-by-hand) |
| 5. Why is your RPC call slow? | [Watch](https://youtu.be/2jphOlLZnNE) | [rpc-call-anatomy](https://github.com/jesperkristensen58/rpc-call-anatomy) |
| 6. Where a whole page's time goes (the finale) | Coming soon | — |

Made by [Jesper Kristensen](https://www.youtube.com/@cryptojesperk), a founder of [Direct](https://direct.dev).

---

## License

MIT — see [LICENSE](LICENSE). Use it, fork it, learn from it.
