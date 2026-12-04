// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import {Script, console} from "forge-std/Script.sol";
import {IEntryPoint} from "account-abstraction/interfaces/IEntryPoint.sol";
import {ZKNOX_dilithium} from "ETHDILITHIUM/src/ZKNOX_dilithium.sol";
import {PQAccountFactory} from "../src/PQAccountFactory.sol";
import {IPQVerifier} from "../src/interfaces/IPQVerifier.sol";

/// @notice Deploys shared infra only — the NIST-compliant verifier and the
/// account factory. Deliberately does NOT create an account (unlike
/// DeployTestnet.s.sol): on mainnet, account creation should be a deliberate
/// act with the real owner's own pubkey, not bundled into this script with
/// a throwaway test key. Run factory.createAccount(...) separately once you
/// have the real expanded pubkey you want to own the account.
///
/// Real money, unaudited contracts (see README's audit status) — confirm
/// that's accepted before running this with --broadcast.
contract DeployMainnet is Script {
    IEntryPoint constant ENTRY_POINT = IEntryPoint(0x0000000071727De22E5E9d8BAf0edAc6f37da032);

    function run() external {
        vm.startBroadcast();

        ZKNOX_dilithium verifier = new ZKNOX_dilithium();
        console.log("verifier:", address(verifier));

        PQAccountFactory factory = new PQAccountFactory(ENTRY_POINT, IPQVerifier(address(verifier)));
        console.log("factory:", address(factory));

        vm.stopBroadcast();
    }
}
