# Deploying Qeel to BSC mainnet

Real money, unaudited contracts. You've confirmed you want to proceed — this
runbook has you run every signing/broadcasting step yourself, in your own
shell, with your own key. I never see or handle your mainnet private key.

## 0. Prerequisites

- `foundry` installed (`forge`, `cast`)
- Your mainnet private key, exported only in your own shell session:
  ```bash
  export MAINNET_DEPLOYER_KEY=0x...   # never paste this to me
  export BSC_MAINNET_RPC=https://bsc-dataseed.binance.org
  ```
- Real BNB in that address — budget at least **0.15 BNB** (verifier + factory
  deploy was ~0.02–0.03 BNB on testnet at 3 gwei; mainnet gas price is
  usually higher, and you'll also need to fund + exercise an account).

## 1. Deploy the verifier + factory

From `contracts/`:

```bash
forge script script/DeployMainnet.s.sol --rpc-url $BSC_MAINNET_RPC \
  --private-key $MAINNET_DEPLOYER_KEY --broadcast --legacy
```

This deploys `ZKNOX_dilithium` (the NIST-compliant verifier) and
`PQAccountFactory`, and prints both addresses. **Save them** — you'll need
the factory address for every account you create on this chain.

## 2. Generate a real owner key and expand its pubkey

```bash
cd packages/core
node -e "
const { generateRecoveryPhrase, deriveMLDSASeed } = require('./src/keys.ts');
const { keygenFromSeed } = require('./src/signing.ts');
// ... or just reuse packages/core/scripts/send_test_userop.mjs's key-gen
// block (steps 1-2) — it prints the raw pubkey, write that hex down.
"
```

Simpler: run steps 1–2 of `packages/core/scripts/send_test_userop.mjs`
directly (it already generates a key and expands the pubkey via
`contracts/tooling/expand_raw_pubkey.py` against the vendored dilithium_py
in `contracts/lib/ETHDILITHIUM/pythonref`). **Write down the recovery
phrase it caches to `/tmp/qeel-test-wallet.txt` and move it somewhere
durable** — losing it loses the account, same as any seed phrase.

## 3. Create the account

```bash
cast send $FACTORY_ADDRESS "createAccount(bytes,uint256)" $EXPANDED_PUBKEY_HEX 0 \
  --rpc-url $BSC_MAINNET_RPC --private-key $MAINNET_DEPLOYER_KEY --legacy \
  --gas-limit 10000000
```

(10M gas limit — testnet's actual usage was ~6.74M; mainnet's SSTORE costs
are the same per EIP-2929/2930 rules so this should hold, but check the
receipt's `gasUsed` and bump if you see "out of gas.")

Compute the predicted address first with `cast call
$FACTORY_ADDRESS "getAddress(bytes,uint256)(address)" ...` if you want to
fund it before creating it.

## 4. Fund the account

The real verified cost from `contracts/test/PQAccountRealSignature.t.sol`:
**one signature validation = 8,178,776 gas.** Budget
`verificationGasLimit = 9_500_000` (a safety margin over that measured
number) plus `callGasLimit` and `preVerificationGas` for whatever the
UserOp actually does. At mainnet gas prices, prefund = sum of those three
× `maxFeePerGas` — check current BSC gas price (`cast gas-price --rpc-url
$BSC_MAINNET_RPC`) before funding, it won't be the testnet's 3 gwei.

```bash
cast send $ACCOUNT_ADDRESS --value 0.05ether \
  --rpc-url $BSC_MAINNET_RPC --private-key $MAINNET_DEPLOYER_KEY --legacy
```

## 5. Bundler

Start Alto against mainnet (separate port from the testnet one so both can
run side by side):

```bash
npx -y @pimlico/alto@0.0.21 \
  --entrypoints 0x0000000071727De22E5E9d8BAf0edAc6f37da032 \
  --rpc-url $BSC_MAINNET_RPC \
  --executor-private-keys $MAINNET_DEPLOYER_KEY \
  --utility-private-key $MAINNET_DEPLOYER_KEY \
  --port 4001 --legacy-transactions --safe-mode false \
  --static-max-priority-fee-per-gas 3 --floor-max-fee-per-gas 3
```

Same caveat as testnet: Alto's executor key signs and pays for bundling
transactions — that's also real money. Run this yourself too, or tell me
the mainnet RPC/bundler URLs once it's running and I'll wire `apps/api`'s
`.env` to point at it (I can edit config and verify via read-only RPC
calls; I won't run this process with your key).

## 6. Sending a real UserOp

Once `apps/api`'s `.env` has `BSC_MAINNET_RPC_URL` / `BSC_MAINNET_BUNDLER_URL`
set and the server's restarted, `packages/core/scripts/send_test_userop.mjs`
works the same way against mainnet — point `BSC_TESTNET_RPC`/chain-id
in it at mainnet values (97 → 56), or ask me to make a
`send_mainnet_userop.mjs` variant once you're at this step. **You run the
part that needs `DEPLOYER_PRIVATE_KEY` in your own shell** — I can prepare
the script and verify the result (receipt, balances) afterward, read-only.
