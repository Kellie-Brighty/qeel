import { shake256 } from '@noble/hashes/sha3.js';
import { genCrystals, XOF128 } from '@noble/post-quantum/_crystals.js';
import { bytesToHex, encodeAbiParameters } from 'viem';

/**
 * Expands a raw ML-DSA-44 public key (1312 bytes, as produced by
 * @noble/post-quantum's keygen) into the on-chain format ZKNOX_dilithium's
 * NIST-mode verify() expects: abi.encode(bytes A_hat, bytes tr, bytes t1),
 * where A_hat/t1 are themselves abi-encoded uint256[][][] / uint256[][]
 * matrices of NTT-domain coefficients packed 8-per-word.
 *
 * TypeScript port of contracts/tooling/expand_raw_pubkey.py (itself reusing
 * dilithium_py's tested internals) — written so account creation/key
 * rotation can run in the browser instead of shelling out to Python.
 * Every algorithmic choice here (rejection-sampling seed order, NTT
 * normalization, bit-packing) is cross-validated byte-for-byte against that
 * Python script in packages/core/src/pubkeyExpand.crossvalidate.test.ts —
 * do not change either side without re-running that test.
 */

const N = 256;
const Q = 8380417;
const F = 8347681; // 256^-1 mod q
const ROOT_OF_UNITY = 1753;
const D = 13; // Power2Round's dropped low bits (FIPS 204 Table 1)
const K = 4; // ML-DSA-44
const L = 4;
const TR_BYTES = 64;
const PK_SIZE = 32 + 32 * K * 10; // rho || t1 (10 bits/coeff, packed) = 1312 for K=4

// Same CRYSTALS parameter instantiation @noble/post-quantum/ml-dsa.js uses
// internally for ML-DSA-44 — reusing their published genCrystals() (a public
// subpath export, not a private reach-in) gets an already-audited NTT for free.
const crystals = genCrystals({
  N,
  Q,
  F,
  ROOT_OF_UNITY,
  newPoly: (n: number) => new Int32Array(n),
  isKyber: false,
  brvBits: 8,
});

type Poly = Int32Array;

/** FIPS 204 SimpleBitUnpack with d=10, no compress/verify transform — t1's
 * coefficients are stored as plain unsigned 10-bit values. */
const t1Coder = crystals.bitsCoder(10, { encode: (i: number) => i, decode: (i: number) => i });

/** FIPS 204 Algorithm 14 (RejNTTPoly): samples a polynomial already in NTT
 * form via rejection sampling on 3-byte little-endian candidates < Q. */
function rejNttPoly(xof: () => Uint8Array): Poly {
  const r = new Int32Array(N);
  let j = 0;
  while (j < N) {
    const b = xof();
    for (let i = 0; j < N && i <= b.length - 3; i += 3) {
      const t = (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16)) & 0x7fffff;
      if (t < Q) r[j++] = t;
    }
  }
  return r;
}

function unpackPublicKey(pk: Uint8Array): { rho: Uint8Array; t1: Poly[] } {
  if (pk.length !== PK_SIZE) {
    throw new Error(`expected a ${PK_SIZE}-byte raw ML-DSA-44 public key, got ${pk.length}`);
  }
  const rho = pk.slice(0, 32);
  const t1: Poly[] = [];
  const polyBytes = t1Coder.bytesLen; // 320
  for (let i = 0; i < K; i++) {
    const chunk = pk.slice(32 + i * polyBytes, 32 + (i + 1) * polyBytes);
    t1.push(t1Coder.decode(chunk) as Poly);
  }
  return { rho, t1 };
}

/** ExpandA (FIPS 204 Algorithm 32): seed is rho || j || i for row i, column
 * j — matching both dilithium_py's `rho + bytes([j, i])` and
 * @noble/post-quantum/ml-dsa.js's `xof.get(j, i)` call convention exactly. */
function expandMatrix(rho: Uint8Array): Poly[][] {
  const xof = XOF128(rho);
  const matrix: Poly[][] = [];
  for (let i = 0; i < K; i++) {
    const row: Poly[] = [];
    for (let j = 0; j < L; j++) row.push(rejNttPoly(xof.get(j, i)));
    matrix.push(row);
  }
  xof.clean();
  return matrix;
}

/** packs 256 coefficients of `m` bits each into 256*m/256 uint256 words,
 * `256/m` values per word, LSB-first — matches dilithium_py's
 * `Polynomial.compact_256(m)` exactly (called with m=32 by the deployment
 * prep code, so 8 coefficients per word). */
function compact256(coeffs: Poly, m: number): bigint[] {
  const perWord = 256 / m;
  const words = new Array<bigint>(N / perWord).fill(0n);
  for (let i = 0; i < N; i++) {
    const wordIdx = Math.floor((i * m) / 256);
    words[wordIdx] |= BigInt(coeffs[i]) << BigInt((i % perWord) * m);
  }
  return words;
}

/**
 * Expands a raw 1312-byte ML-DSA-44 public key into the hex-encoded
 * abi.encode(bytes,bytes,bytes) blob PQAccountFactory.createAccount() and
 * PQAccount.rotateOwnerKey() expect as `pubkey`.
 */
export function expandPublicKeyForOnChain(rawPublicKey: Uint8Array): `0x${string}` {
  const { rho, t1 } = unpackPublicKey(rawPublicKey);
  const tr = shake256(rawPublicKey, { dkLen: TR_BYTES });
  const aHat = expandMatrix(rho);

  // t1 ← NTT(t1 << d) — FIPS 204's public-key reconstruction scales t1 back
  // up by the bits Power2Round dropped before entering NTT form.
  const t1Ntt = t1.map((poly) => {
    const shifted = new Int32Array(N);
    for (let i = 0; i < N; i++) shifted[i] = poly[i] << D;
    return crystals.NTT.encode(shifted) as Poly;
  });

  const aHatCompact = aHat.map((row) => row.map((poly) => compact256(poly, 32)));
  const t1Compact = t1Ntt.map((poly) => compact256(poly, 32));

  const aHatEncoded = encodeAbiParameters([{ type: 'uint256[][][]' }], [aHatCompact]);
  const t1Encoded = encodeAbiParameters([{ type: 'uint256[][]' }], [t1Compact]);

  return encodeAbiParameters(
    [{ type: 'bytes' }, { type: 'bytes' }, { type: 'bytes' }],
    [aHatEncoded, bytesToHex(tr), t1Encoded],
  );
}
