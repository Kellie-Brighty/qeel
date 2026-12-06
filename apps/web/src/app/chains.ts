export type ChainName = 'bsc-testnet' | 'bsc-mainnet';

export interface ChainInfo {
  chainId: number;
  rpcUrl: string;
  factoryAddress: `0x${string}`;
  displayName: string;
  explorerBase: string;
}

// Factory addresses from this project's own testnet/mainnet deployments
// (contracts/script/DeployTestnet.s.sol, DeployMainnet.s.sol broadcasts).
export const CHAINS: Record<ChainName, ChainInfo> = {
  'bsc-testnet': {
    chainId: 97,
    rpcUrl: 'https://bsc-testnet-rpc.publicnode.com',
    factoryAddress: '0xcecffbae17929572d07f3dfcf0063df483566ce1',
    displayName: 'BNB Smart Chain (testnet)',
    explorerBase: 'https://testnet.bscscan.com',
  },
  'bsc-mainnet': {
    chainId: 56,
    // bsc-dataseed.binance.org's own eth_sendRawTransaction enforces a
    // 16,777,216 (2^24) per-tx gas cap — this account's first-ever tx
    // (counterfactual deployment + ML-DSA verification together) needs
    // ~26.5M, well over that. publicnode lacks that cap but rate-limits
    // the bundler's rapid binary-search gas-estimation calls instead.
    // Overridable via VITE_BNB_MAINNET_RPC_URL (apps/web/.env.local, untracked)
    // so a real API key never ends up committed to source.
    rpcUrl: import.meta.env.VITE_BNB_MAINNET_RPC_URL || 'https://bsc.publicnode.com',
    factoryAddress: '0x6A8C6d192b6D81EbA2635429ebcdD56b85c4d1d3',
    displayName: 'BNB Smart Chain',
    explorerBase: 'https://bscscan.com',
  },
};

// Single-chain MVP: no chain switcher in the UI yet, so every screen reads
// from this one chain. Real money on every send/guardian-change once this
// is 'bsc-mainnet' — flip back to 'bsc-testnet' for free testing, or build
// a real chain-selector screen instead of a single hardcoded constant.
export const ACTIVE_CHAIN: ChainName = 'bsc-mainnet';

export function explorerTxUrl(chain: ChainName, hash: string): string {
  return `${CHAINS[chain].explorerBase}/tx/${hash}`;
}

// Overridable via VITE_API_BASE (apps/web/.env.local, untracked) so local
// dev keeps hitting the local apps/api server without touching this file.
export const API_BASE = import.meta.env.VITE_API_BASE || 'https://api.useqeel.xyz';
export const bundlerUrl = (chain: ChainName) => `${API_BASE}/bundler/${chain}`;
