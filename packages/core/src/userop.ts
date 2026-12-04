import { type Address, type Hex, concatHex, pad, toHex } from 'viem';
import { getUserOperationHash, type UserOperation } from 'viem/account-abstraction';
import { signWithSeed } from './signing.js';

export const ENTRY_POINT_V07: Address = '0x0000000071727De22E5E9d8BAf0edAc6f37da032';

/** An unsigned UserOperation, in the "unpacked" shape bundlers' JSON-RPC
 * expects (viem packs the a-few-fields-into-one-bytes32 PackedUserOperation
 * form internally, only for the hash — see getUserOperationHash). */
export interface UnsignedUserOperation {
  sender: Address;
  nonce: bigint;
  factory?: Address;
  factoryData?: Hex;
  callData: Hex;
  callGasLimit: bigint;
  verificationGasLimit: bigint;
  preVerificationGas: bigint;
  maxFeePerGas: bigint;
  maxPriorityFeePerGas: bigint;
  paymasterAndData?: Hex;
}

/**
 * Hashes the UserOp exactly as EntryPoint v0.7's getUserOpHash() does
 * on-chain (confirmed field-for-field against
 * lib/account-abstraction/contracts/core/{EntryPoint,UserOperationLib}.sol),
 * signs that hash with the ML-DSA-44 key derived from `seed`, and attaches
 * the signature. `seed` is wiped by signWithSeed before this returns.
 */
export function buildAndSignUserOp(
  op: UnsignedUserOperation,
  seed: Uint8Array,
  chainId: number,
): { userOperation: UserOperation<'0.7'>; userOpHash: Hex } {
  const userOperation: UserOperation<'0.7'> = {
    ...op,
    paymasterAndData: op.paymasterAndData ?? '0x',
    signature: '0x', // placeholder — getUserOperationHash does not read it
  };

  const userOpHash = getUserOperationHash({
    chainId,
    entryPointAddress: ENTRY_POINT_V07,
    entryPointVersion: '0.7',
    userOperation,
  });

  const message = Uint8Array.from(Buffer.from(userOpHash.slice(2), 'hex'));
  const { signature } = signWithSeed(seed, message);

  return {
    userOperation: { ...userOperation, signature: toHex(signature) },
    userOpHash,
  };
}

/** `initCode` for EntryPoint v0.7's getSender(): factory address || factoryData,
 * or empty once the account is already deployed. Not needed if `factory` is
 * passed directly to the bundler (most v0.7 bundlers accept it split out),
 * but kept here for anything that still wants the concatenated form. */
export function packInitCode(factory?: Address, factoryData?: Hex): Hex {
  if (!factory) return '0x';
  return concatHex([factory, factoryData ?? '0x']);
}

/** EntryPoint's accountGasLimits / gasFees packing: high 128 bits || low 128 bits. */
export function packUint128Pair(high: bigint, low: bigint): Hex {
  return concatHex([pad(toHex(high), { size: 16 }), pad(toHex(low), { size: 16 })]);
}
