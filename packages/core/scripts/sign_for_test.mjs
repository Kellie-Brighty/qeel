// Test-only bridge for Foundry's ffi: generates a real ML-DSA-44 keypair from
// a seed and signs a message with it, using the exact packages/core signing
// path (no shortcuts), so Solidity tests can verify a genuinely
// TypeScript-produced signature instead of the Python reference signer's.
import { ml_dsa44 } from '@noble/post-quantum/ml-dsa.js';

const strip0x = (s) => (s.startsWith('0x') ? s.slice(2) : s);
const [, , seedHex, messageHex] = process.argv;
const seed = Uint8Array.from(Buffer.from(strip0x(seedHex), 'hex'));
const message = Uint8Array.from(Buffer.from(strip0x(messageHex), 'hex'));

if (seed.length !== 32) throw new Error('seed must be 32 bytes');
if (message.length !== 32) throw new Error('message must be 32 bytes');

const { secretKey, publicKey } = ml_dsa44.keygen(seed);
const signature = ml_dsa44.sign(message, secretKey);

process.stdout.write(JSON.stringify({
  publicKey: '0x' + Buffer.from(publicKey).toString('hex'),
  signature: '0x' + Buffer.from(signature).toString('hex'),
}));
