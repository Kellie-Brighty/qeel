/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BNB_MAINNET_RPC_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
