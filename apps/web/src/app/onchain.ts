import { createPublicClient, encodeFunctionData, http, toHex, type Address } from 'viem';
import { keygenFromSeed } from '@qeel/core/signing';
import { expandPublicKeyForOnChain } from '@qeel/core/pubkeyExpand';
import { buildAndSignUserOp, ENTRY_POINT_V07, type UnsignedUserOperation } from '@qeel/core/userop';
import { wipe } from '@qeel/core/keys';
import { CHAINS, bundlerUrl, type ChainName } from './chains.js';

const FACTORY_ABI = [
  { type: 'function', name: 'getAddress', stateMutability: 'view', inputs: [{ type: 'bytes' }, { type: 'uint256' }], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'createAccount', stateMutability: 'nonpayable', inputs: [{ type: 'bytes' }, { type: 'uint256' }], outputs: [{ type: 'address' }] },
] as const;
const ENTRY_POINT_ABI = [
  { type: 'function', name: 'getNonce', stateMutability: 'view', inputs: [{ type: 'address' }, { type: 'uint192' }], outputs: [{ type: 'uint256' }] },
] as const;
const ACCOUNT_ABI = [
  { type: 'function', name: 'execute', stateMutability: 'nonpayable', inputs: [{ type: 'address' }, { type: 'uint256' }, { type: 'bytes' }], outputs: [] },
] as const;
const RECOVERY_ABI = [
  { type: 'function', name: 'proposeGuardianChange', stateMutability: 'nonpayable', inputs: [{ type: 'address[3]' }], outputs: [] },
] as const;

const SALT = 0n;

// ML-DSA-44 signature verification alone measures ~8.1M gas in forge's gas
// report (validateUserOp), and first-time account deployment adds another
// ~6.7M (createAccount) — both come out of this same budget during the
// ERC-4337 validation phase. 15M left too little real-world margin and
// tripped Alto's "AA26 over verificationGasLimit" (Alto's own
// --simulation-verification-gas-limit must also be raised to match).
const DRAFT_GAS = (maxFeePerGas: bigint) => ({
  callGasLimit: 500_000n,
  verificationGasLimit: 30_000_000n,
  preVerificationGas: 200_000n,
  maxFeePerGas,
  maxPriorityFeePerGas: maxFeePerGas,
});

// Alto's own eth_estimateUserOperationGas already pads its binary-search
// result for safety — stacking our own +30% on top of that was taking a real
// ~15-19M verification cost past the ~20-26M range that trips RPC nodes'
// "gas limit too high" sanity caps. +10% is just headroom against gas price
// drift between this estimate and the actual submit.
const applyMargin = (hex: `0x${string}`) => (BigInt(hex) * 11n) / 10n;

function publicClientFor(chain: ChainName) {
  return createPublicClient({ transport: http(CHAINS[chain].rpcUrl) });
}

/** Derives the account's expanded (on-chain-format) pubkey and its CREATE2
 * address — pure computation plus one read-only RPC call, no gas, no
 * wallet interaction. Safe to call just to display an address. */
export async function deriveAccount(
  seed: Uint8Array,
  chain: ChainName,
): Promise<{ address: Address; expandedPubkey: `0x${string}` }> {
  const { publicKey, secretKey } = keygenFromSeed(seed);
  wipe(secretKey);
  const expandedPubkey = expandPublicKeyForOnChain(publicKey);
  const address = await publicClientFor(chain).readContract({
    address: CHAINS[chain].factoryAddress,
    abi: FACTORY_ABI,
    functionName: 'getAddress',
    args: [expandedPubkey, SALT],
  });
  return { address, expandedPubkey };
}

export async function isDeployed(address: Address, chain: ChainName): Promise<boolean> {
  const code = await publicClientFor(chain).getCode({ address });
  return !!code && code !== '0x';
}

async function bundlerRpc(chain: ChainName, method: string, params: unknown[]) {
  const res = await fetch(bundlerUrl(chain), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  const body = await res.json();
  if (body.error) throw new Error(`${method}: ${JSON.stringify(body.error)}`);
  return body.result;
}

function toRpcUserOp(op: ReturnType<typeof buildAndSignUserOp>['userOperation']) {
  const rpcOp: Record<string, unknown> = {
    sender: op.sender,
    nonce: toHex(op.nonce),
    callData: op.callData,
    callGasLimit: toHex(op.callGasLimit),
    verificationGasLimit: toHex(op.verificationGasLimit),
    preVerificationGas: toHex(op.preVerificationGas),
    maxFeePerGas: toHex(op.maxFeePerGas),
    maxPriorityFeePerGas: toHex(op.maxPriorityFeePerGas),
    signature: op.signature,
  };
  if (op.factory) {
    rpcOp.factory = op.factory;
    rpcOp.factoryData = op.factoryData;
  }
  return rpcOp;
}

export interface SubmitResult {
  userOpHash: `0x${string}`;
  transactionHash?: `0x${string}`;
  success?: boolean;
}

export interface ExecuteQuote {
  /** Estimated gas cost alone, in wei (not counting `value`). */
  gasFeeWei: bigint;
  /** gasFeeWei + value — what the account needs to hold in total. */
  totalNeededWei: bigint;
  balanceWei: bigint;
  sufficient: boolean;
  /** True when this call would also pay to deploy the account (first
   * send from a brand-new address) — the main reason gas can look high. */
  willDeploy: boolean;
}

/**
 * Same estimation path as `submitExecute`, without signing or submitting —
 * so the UI can show the real gas cost and catch "not enough funds" before
 * the user commits to a send, not after. Re-run right before submitting,
 * since gas price and nonce can both drift between a quote and a submit.
 */
export async function quoteExecute(
  seed: Uint8Array,
  chain: ChainName,
  target: Address,
  value: bigint,
  data: `0x${string}`,
): Promise<ExecuteQuote> {
  const publicClient = publicClientFor(chain);
  const { address, expandedPubkey } = await deriveAccount(seed, chain);
  const deployed = await isDeployed(address, chain);

  const nonce = await publicClient.readContract({
    address: ENTRY_POINT_V07,
    abi: ENTRY_POINT_ABI,
    functionName: 'getNonce',
    args: [address, 0n],
  });
  const callData = encodeFunctionData({ abi: ACCOUNT_ABI, functionName: 'execute', args: [target, value, data] });
  const gasPrice = await publicClient.getGasPrice();
  const maxFeePerGas = gasPrice * 3n;

  const factoryFields: Pick<UnsignedUserOperation, 'factory' | 'factoryData'> = deployed
    ? {}
    : {
        factory: CHAINS[chain].factoryAddress,
        factoryData: encodeFunctionData({ abi: FACTORY_ABI, functionName: 'createAccount', args: [expandedPubkey, SALT] }),
      };

  const draft = buildAndSignUserOp(
    { sender: address, nonce, callData, ...factoryFields, ...DRAFT_GAS(maxFeePerGas) },
    seed.slice(),
    chain === 'bsc-mainnet' ? 56 : 97,
  );

  const estimate = (await bundlerRpc(chain, 'eth_estimateUserOperationGas', [
    toRpcUserOp(draft.userOperation),
    ENTRY_POINT_V07,
  ])) as Record<string, `0x${string}`>;

  const gasFeeWei =
    (applyMargin(estimate.callGasLimit) +
      applyMargin(estimate.verificationGasLimit) +
      applyMargin(estimate.preVerificationGas)) *
    maxFeePerGas;
  const totalNeededWei = gasFeeWei + value;
  const balanceWei = await publicClient.getBalance({ address });

  return { gasFeeWei, totalNeededWei, balanceWei, sufficient: balanceWei >= totalNeededWei, willDeploy: !deployed };
}

/**
 * Builds, signs (via buildAndSignUserOp, reusing `seed` — never persisted,
 * only ever held in memory while unlocked), estimates real gas from the
 * bundler, and submits a UserOp that calls `account.execute(target, value,
 * data)`. Deploys the account first (counterfactual, via
 * factory/factoryData) if it doesn't exist yet — paid from whatever BNB is
 * already sitting at the predicted address. `target === accountAddress`
 * with real `data` is how every onlySelf-gated PQRecovery method (guardian
 * changes, key rotation) is invoked; a plain value transfer passes
 * `target === recipient, data: '0x'` instead.
 */
export async function submitExecute(
  seed: Uint8Array,
  chain: ChainName,
  target: Address,
  value: bigint,
  data: `0x${string}`,
): Promise<SubmitResult> {
  const publicClient = publicClientFor(chain);
  const { address, expandedPubkey } = await deriveAccount(seed, chain);
  const deployed = await isDeployed(address, chain);

  const nonce = await publicClient.readContract({
    address: ENTRY_POINT_V07,
    abi: ENTRY_POINT_ABI,
    functionName: 'getNonce',
    args: [address, 0n],
  });
  const callData = encodeFunctionData({ abi: ACCOUNT_ABI, functionName: 'execute', args: [target, value, data] });
  const gasPrice = await publicClient.getGasPrice();
  const maxFeePerGas = gasPrice * 3n;

  const factoryFields: Pick<UnsignedUserOperation, 'factory' | 'factoryData'> = deployed
    ? {}
    : {
        factory: CHAINS[chain].factoryAddress,
        factoryData: encodeFunctionData({ abi: FACTORY_ABI, functionName: 'createAccount', args: [expandedPubkey, SALT] }),
      };

  const draft = buildAndSignUserOp(
    { sender: address, nonce, callData, ...factoryFields, ...DRAFT_GAS(maxFeePerGas) },
    seed.slice(),
    chain === 'bsc-mainnet' ? 56 : 97,
  );

  const estimate = (await bundlerRpc(chain, 'eth_estimateUserOperationGas', [
    toRpcUserOp(draft.userOperation),
    ENTRY_POINT_V07,
  ])) as Record<string, `0x${string}`>;

  const finalGas = {
    callGasLimit: applyMargin(estimate.callGasLimit),
    verificationGasLimit: applyMargin(estimate.verificationGasLimit),
    preVerificationGas: applyMargin(estimate.preVerificationGas),
    maxFeePerGas,
    maxPriorityFeePerGas: maxFeePerGas,
  };
  const neededPrefund =
    (finalGas.callGasLimit + finalGas.verificationGasLimit + finalGas.preVerificationGas) * finalGas.maxFeePerGas;
  const neededTotal = neededPrefund + value; // gas comes from the account's own balance too, same as `value`
  const balance = await publicClient.getBalance({ address });
  if (balance < neededTotal) {
    throw new Error(
      `This account needs about ${neededTotal} wei (gas + amount) and only has ${balance}. Fund ${address} first.`,
    );
  }

  const { userOperation } = buildAndSignUserOp(
    { sender: address, nonce, callData, ...factoryFields, ...finalGas },
    seed.slice(),
    chain === 'bsc-mainnet' ? 56 : 97,
  );

  const sentHash = (await bundlerRpc(chain, 'eth_sendUserOperation', [
    toRpcUserOp(userOperation),
    ENTRY_POINT_V07,
  ])) as `0x${string}`;

  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    const receipt = (await bundlerRpc(chain, 'eth_getUserOperationReceipt', [sentHash])) as {
      receipt: { transactionHash: `0x${string}` };
      success: boolean;
    } | null;
    if (receipt) return { userOpHash: sentHash, transactionHash: receipt.receipt.transactionHash, success: receipt.success };
  }
  return { userOpHash: sentHash };
}

/**
 * Deploys the account on its own, via a no-op `execute(self, 0, '0x')` call,
 * so the first *real* send isn't also paying the factory's ~6.7M gas on top
 * of ML-DSA verification — a combined ~26.5M that some RPC nodes' own
 * "gas limit too high" sanity caps reject outright (seen on both
 * bsc-dataseed and Alchemy). Splitting it into its own tx keeps each one
 * under that kind of cap. No-op if the account is already deployed.
 */
export async function activateAccount(seed: Uint8Array, chain: ChainName): Promise<SubmitResult> {
  const { address } = await deriveAccount(seed, chain);
  return submitExecute(seed, chain, address, 0n, '0x');
}

export function encodeProposeGuardianChange(guardians: [Address, Address, Address]): `0x${string}` {
  return encodeFunctionData({ abi: RECOVERY_ABI, functionName: 'proposeGuardianChange', args: [guardians] });
}
