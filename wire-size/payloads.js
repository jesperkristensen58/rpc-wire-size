// Companion code for Episode 3 — the wire-size / parse-cost demo from the video.
//
// One synthetic-but-realistic Ethereum block, shaped two ways:
//   - jsonRpcResponse:   the COMPACT shape an `eth_getBlockByNumber` response uses
//                        (a JSON-RPC 2.0 envelope; numbers as hex strings).
//   - restStyleResponse: the SAME block reshaped the way a verbose REST API tends to
//                        return it (descriptive field names, decoded values, more nesting).
//
// Values are synthetic but HIGH-ENTROPY and DETERMINISTIC — generated from a seeded PRNG,
// not `Math.random`, so the demo is reproducible on camera AND compresses like real block
// data (real hashes/addresses/signatures don't have long runs of zeros). The point is the
// *shape* and relative *size* of the encodings — not the specific block. We never claim
// this is a real on-chain block.

export const TX_COUNT = 8;

// --- deterministic PRNG (mulberry32) → reproducible "random-looking" hex ----------
function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const randHex = (seed, nChars) => {
  const rng = makeRng(seed);
  let s = '0x';
  for (let i = 0; i < nChars; i++) s += Math.floor(rng() * 16).toString(16);
  return s;
};
const hash = (seed) => randHex(seed, 64); // 32-byte hash
const addr = (seed) => randHex(seed, 40); // 20-byte address
const hex = (n, byteLen) => '0x' + BigInt(n).toString(16).padStart(byteLen * 2, '0');

const ONE_ETH_WEI = 1000000000000000000n; // 1e18 wei, as BigInt (exceeds Number safe range)

const transactions = Array.from({ length: TX_COUNT }, (_, i) => {
  const n = i + 1;
  const valueWei = ONE_ETH_WEI * BigInt(n);

  return {
    // JSON-RPC / eth_getBlockByNumber shape — hex strings everywhere
    rpc: {
      hash: hash(0xabc0000 + n),
      nonce: hex(n, 1),
      blockHash: hash(0xbbb0000),
      blockNumber: '0x1219c20', // 19,000,000
      transactionIndex: hex(i, 1),
      from: addr(0x1111000 + n),
      to: addr(0x2222000 + n),
      value: '0x' + valueWei.toString(16),
      gas: '0x5208',
      gasPrice: '0x4a817c800',
      input: '0x',
      type: '0x2',
      chainId: '0x1',
      v: '0x1',
      r: hash(0xccc0000 + n),
      s: hash(0xddd0000 + n),
    },
    // verbose REST shape — descriptive names, decoded values, nested signature
    rest: {
      transactionHash: hash(0xabc0000 + n),
      nonce: n,
      blockHash: hash(0xbbb0000),
      blockNumber: 19000000,
      transactionIndex: i,
      senderAddress: addr(0x1111000 + n),
      recipientAddress: addr(0x2222000 + n),
      valueInWei: valueWei.toString(),
      valueInEther: String(n),
      gasLimit: 21000,
      gasPriceInWei: '20000000000',
      inputData: '0x',
      transactionType: 'eip1559',
      chainId: 1,
      signature: {
        v: 1,
        r: hash(0xccc0000 + n),
        s: hash(0xddd0000 + n),
      },
    },
  };
});

// The compact JSON-RPC 2.0 response, as `eth_getBlockByNumber` returns it.
export const jsonRpcResponse = {
  jsonrpc: '2.0',
  id: 1,
  result: {
    number: '0x1219c20',
    hash: hash(0xbbb0000),
    parentHash: hash(0xaaa0000),
    nonce: '0x0000000000000000',
    sha3Uncles: hash(0xeee0000),
    logsBloom: randHex(0x100b1009, 512), // 256-byte bloom, high-entropy like a real one
    transactionsRoot: hash(0xf110000),
    stateRoot: hash(0xf220000),
    receiptsRoot: hash(0xf330000),
    miner: addr(0x9999000),
    difficulty: '0x0',
    totalDifficulty: '0xc70d815d562d3cfa955',
    extraData: '0x',
    size: '0x220c',
    gasLimit: '0x1c9c380',
    gasUsed: '0x1abc12',
    timestamp: '0x65f1a2b3',
    baseFeePerGas: '0x12a05f200',
    transactions: transactions.map((t) => t.rpc),
  },
};

// The same block, reshaped as a verbose REST resource.
export const restStyleResponse = {
  data: {
    block: {
      blockNumber: 19000000,
      blockHash: hash(0xbbb0000),
      parentBlockHash: hash(0xaaa0000),
      nonce: '0x0000000000000000',
      sha3Uncles: hash(0xeee0000),
      logsBloomFilter: randHex(0x100b1009, 512),
      transactionsRoot: hash(0xf110000),
      stateRoot: hash(0xf220000),
      receiptsRoot: hash(0xf330000),
      minerAddress: addr(0x9999000),
      difficulty: 0,
      totalDifficulty: '234500000000000000000000',
      extraData: '0x',
      sizeInBytes: 8716,
      gasLimit: 30000000,
      gasUsed: 1751058,
      timestampUnix: 1710337203,
      timestampIso: '2024-03-13T14:20:03Z',
      baseFeePerGasInWei: '5000000000',
      transactionCount: TX_COUNT,
      transactions: transactions.map((t) => t.rest),
    },
  },
};
