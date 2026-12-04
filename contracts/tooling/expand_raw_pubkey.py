# Takes a RAW 1312-byte ML-DSA-44 public key (hex, as produced by
# @noble/post-quantum or dilithium_py's own key_derive) and emits the same
# abi.encode(bytes,bytes,bytes) "expanded" form prepare_pk_for_deployment.py
# produces from a seed. Reuses dilithium_py's own tested _unpack_pk /
# _expand_matrix_from_seed / _h — no new crypto code, just skips the
# key_derive step since we already have a real pk from elsewhere.
from dilithium_py.dilithium.default_parameters import Dilithium2 as D
from dilithium_py.shake.shake_wrapper import shake128, shake256
from dilithium_py.keccak_prng.keccak_prng_wrapper import Keccak256PRNG

import sys
from eth_abi import encode

# Inlined from prepare_pk_for_deployment.py's prepare_public_key_for_deployment():
# that file has argv-dependent top-level code, so importing it as a module
# would execute it against THIS script's argv. Same encoding, just copy-pasted
# instead of imported so it can't silently break on an sys.argv mismatch.
def prepare_public_key_for_deployment(A_hat_compact, tr_hex, t1_compact):
    tr_bytes = bytes.fromhex(tr_hex)
    if len(tr_bytes) != 64:
        raise ValueError(f'tr must be exactly 64 bytes, got {len(tr_bytes)} bytes')
    A_hat_stringified = [[[int(val) for val in col] for col in row] for row in A_hat_compact]
    t1_stringified = [[int(val) for val in row] for row in t1_compact]
    a_hat_encoded = encode(['uint256[][][]'], [A_hat_stringified])
    t1_encoded = encode(['uint256[][]'], [t1_stringified])
    return encode(['bytes', 'bytes', 'bytes'], [a_hat_encoded, tr_bytes, t1_encoded])

if sys.argv[1] == 'ETH':
    xof = Keccak256PRNG
    xof2 = Keccak256PRNG
elif sys.argv[1] == 'NIST':
    xof = shake256
    xof2 = shake128

pk = bytes.fromhex(sys.argv[2])

rho, t1 = D._unpack_pk(pk)
A_hat = D._expand_matrix_from_seed(rho, _xof=xof2)
tr = D._h(pk, 64, _xof=xof)

t1 = t1.scale(1 << D.d).to_ntt()

A_hat_compact = A_hat.compact_256(32)
t1_compact_raw = t1.compact_256(32)
t1_compact = [row[0] for row in t1_compact_raw]

expanded_pk_bytes = prepare_public_key_for_deployment(
    A_hat_compact, tr.hex(), t1_compact
)

print(expanded_pk_bytes.hex())
