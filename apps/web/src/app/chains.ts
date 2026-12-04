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
    rpcUrl: 'https://bsc-dataseed.binance.org',
    factoryAddress: '0x6A8C6d192b6D81EbA2635429ebcdD56b85c4d1d3',
    displayName: 'BNB Smart Chain',
    explorerBase: 'https://bscscan.com',
  },
};

export function explorerTxUrl(chain: ChainName, hash: string): string {
  return `${CHAINS[chain].explorerBase}/tx/${hash}`;
}

export const API_BASE = 'http://localhost:8787';
export const bundlerUrl = (chain: ChainName) => `${API_BASE}/bundler/${chain}`;
