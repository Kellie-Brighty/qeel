#!/usr/bin/env bash
# lib/ is gitignored (see .gitignore) — run this after cloning.
set -euo pipefail
cd "$(dirname "$0")"

forge install ZKNoxHQ/ETHDILITHIUM --no-commit
git -C lib/ETHDILITHIUM checkout f9f4fe1d84e68304b425e054c273c276fe44ba11
rm -f lib/ETHDILITHIUM/.git

forge install eth-infinitism/account-abstraction --no-commit
git -C lib/account-abstraction checkout v0.7.0
rm -f lib/account-abstraction/.git

make -C lib/ETHDILITHIUM/pythonref install
cp tooling/expand_raw_pubkey.py lib/ETHDILITHIUM/pythonref/expand_raw_pubkey.py

forge build
