// Companion code for Episode 3 — the wire-size / parse-cost demo from the video.
//
// Measures the SAME Ethereum block payload three ways and prints a comparison:
//   - raw byte size   (Buffer.byteLength of the JSON text)
//   - gzipped size    (node:zlib — what actually goes over the wire from most providers)
//   - JSON.parse cost (avg ms/parse over many iterations)
//
// WHAT'S REAL vs WHAT'S CITED:
//   - The two JSON rows are MEASURED, live, and reproducible. Re-run and you'll get the
//     same numbers (synthetic deterministic payload).
//   - The Protobuf row is an ESTIMATE, clearly labeled. We do NOT implement Protobuf here
//     (it deserves its own deep-dive). It's shown only to indicate the direction; the
//     rigorous, real measurement is for a later episode on binary wire formats.

import { gzipSync } from 'node:zlib';
import { jsonRpcResponse, restStyleResponse, TX_COUNT } from './payloads.js';

const ITERATIONS = 100_000;

const rawBytes = (obj) => Buffer.byteLength(JSON.stringify(obj), 'utf8');
const gzipBytes = (obj) => gzipSync(JSON.stringify(obj)).length;

function parseMsPerCall(obj, iterations = ITERATIONS) {
  const json = JSON.stringify(obj);
  for (let i = 0; i < 1000; i++) JSON.parse(json); // warm up the JIT
  const start = process.hrtime.bigint();
  for (let i = 0; i < iterations; i++) JSON.parse(json);
  const end = process.hrtime.bigint();
  return Number(end - start) / 1e6 / iterations; // total ms / calls = ms per call
}

const n = (x) => x.toLocaleString('en-US');
const pad = (s, w) => String(s).padEnd(w);
const padNum = (x, w) => n(x).padStart(w);

// --- measure (real) ---------------------------------------------------------------
const rest = { raw: rawBytes(restStyleResponse), gz: gzipBytes(restStyleResponse) };
const rpc = { raw: rawBytes(jsonRpcResponse), gz: gzipBytes(jsonRpcResponse) };
const restParse = parseMsPerCall(restStyleResponse);
const rpcParse = parseMsPerCall(jsonRpcResponse);

// --- Protobuf: ESTIMATE ONLY (not measured here) -----------------------------------
// Assumed ratio: binary omits field names entirely and packs numbers as bytes, so it
// lands well under even gzipped JSON. We show ~0.3x of the compact RAW JSON as a rough
// marker and label it loudly. The exact figure is measured for real in a later episode.
const PROTOBUF_RATIO = 0.3;
const protobufEstimate = Math.round((rpc.raw * PROTOBUF_RATIO) / 50) * 50;

// --- print ------------------------------------------------------------------------
console.log('');
console.log(`Same block payload (1 header + ${TX_COUNT} transactions), three ways:`);
console.log('');
console.log(`  ${pad('REST-style verbose JSON', 26)} raw ${padNum(rest.raw, 7)} bytes   gzipped ${padNum(rest.gz, 6)} bytes`);
console.log(`  ${pad('JSON-RPC (compact)', 26)} raw ${padNum(rpc.raw, 7)} bytes   gzipped ${padNum(rpc.gz, 6)} bytes`);
console.log(`  ${pad('Protobuf (cited)', 26)}     ~${padNum(protobufEstimate, 6)} bytes   (ESTIMATE — not measured here)`);
console.log('');
console.log(`  JSON.parse cost (avg over ${n(ITERATIONS)} iterations):`);
console.log(`  ${pad('REST-style verbose JSON', 26)} ${(restParse * 1000).toFixed(1)} µs/parse`);
console.log(`  ${pad('JSON-RPC (compact)', 26)} ${(rpcParse * 1000).toFixed(1)} µs/parse`);
console.log('');

// The per-call number looks trivial — the point is what it becomes at provider/indexer scale.
const CALLS_PER_MIN = 5_000_000;
const cpuSecPerMin = (rpcParse * CALLS_PER_MIN) / 1000; // ms * calls / 1000 = seconds
console.log(`  At ${n(CALLS_PER_MIN)} of these calls/min, JSON-RPC parsing alone ≈ ${cpuSecPerMin.toFixed(1)} sec of CPU/min`);
console.log(`  (that's ~${Math.round((cpuSecPerMin / 60) * 100)}% of one core doing nothing but turning text into objects).`);
console.log('');
console.log('  Notes:');
console.log('   - JSON rows are MEASURED and reproducible. Re-run for the same numbers.');
console.log('   - The verbose REST shaping is only modestly bigger raw: the real weight is the');
console.log('     hashes/signatures/bloom, identical in both, and incompressible. Field names');
console.log('     are a smaller slice than people expect — but gzip still shrinks them well.');
console.log(`   - Protobuf row is an ESTIMATE (~${Math.round(PROTOBUF_RATIO * 100)}% of raw JSON) shown for direction only.`);
console.log('     It beats even gzipped JSON for structural reasons (no field names, numbers');
console.log('     stored as bytes). We build and measure it for real in a later episode.');
console.log('');
