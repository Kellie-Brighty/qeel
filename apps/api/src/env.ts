export type ChainName = 'bsc-testnet' | 'bsc-mainnet' | 'elysium-testnet' | 'elysium-mainnet';

export interface ChainConfig {
  chainId: number;
  rpcUrl: string;
  bundlerUrl: string;
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`missing required env var: ${name}`);
  return value;
}

function optional(name: string): string | undefined {
  return process.env[name];
}

/** Only chains with both an RPC and bundler URL configured are enabled —
 * lets a deployment run BSC-only (as we do today) without Elysium env vars
 * being set at all. */
export function loadChainConfigs(): Partial<Record<ChainName, ChainConfig>> {
  const configs: Partial<Record<ChainName, ChainConfig>> = {};

  const bscTestnetRpc = optional('BSC_TESTNET_RPC_URL');
  const bscTestnetBundler = optional('BSC_TESTNET_BUNDLER_URL');
  if (bscTestnetRpc && bscTestnetBundler) {
    configs['bsc-testnet'] = { chainId: 97, rpcUrl: bscTestnetRpc, bundlerUrl: bscTestnetBundler };
  }

  const bscMainnetRpc = optional('BSC_MAINNET_RPC_URL');
  const bscMainnetBundler = optional('BSC_MAINNET_BUNDLER_URL');
  if (bscMainnetRpc && bscMainnetBundler) {
    configs['bsc-mainnet'] = { chainId: 56, rpcUrl: bscMainnetRpc, bundlerUrl: bscMainnetBundler };
  }

  const elysiumTestnetRpc = optional('ELYSIUM_TESTNET_RPC_URL');
  const elysiumTestnetBundler = optional('ELYSIUM_TESTNET_BUNDLER_URL');
  if (elysiumTestnetRpc && elysiumTestnetBundler) {
    configs['elysium-testnet'] = { chainId: 99801, rpcUrl: elysiumTestnetRpc, bundlerUrl: elysiumTestnetBundler };
  }

  const elysiumMainnetRpc = optional('ELYSIUM_MAINNET_RPC_URL');
  const elysiumMainnetBundler = optional('ELYSIUM_MAINNET_BUNDLER_URL');
  if (elysiumMainnetRpc && elysiumMainnetBundler) {
    configs['elysium-mainnet'] = { chainId: 99901, rpcUrl: elysiumMainnetRpc, bundlerUrl: elysiumMainnetBundler };
  }

  return configs;
}

export const PORT = Number(optional('PORT') ?? 8787);
export const DATABASE_URL = optional('DATABASE_URL'); // undefined => alerts route runs in no-op mode
export { required };
