// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import {Script, console} from "forge-std/Script.sol";
import {IEntryPoint} from "account-abstraction/interfaces/IEntryPoint.sol";
import {ZKNOX_dilithium} from "ETHDILITHIUM/src/ZKNOX_dilithium.sol";
import {PQAccountFactory} from "../src/PQAccountFactory.sol";
import {PQAccount} from "../src/PQAccount.sol";
import {IPQVerifier} from "../src/interfaces/IPQVerifier.sol";

/// @notice First real testnet deployment — Phase 3 exit criterion. Deploys the
/// NIST-compliant verifier, the factory, and one account owned by a real
/// ML-DSA-44 key (generated client-side, expanded via
/// contracts/tooling/expand_raw_pubkey.py — see script/testnet-data/).
contract DeployTestnet is Script {
    IEntryPoint constant ENTRY_POINT = IEntryPoint(0x0000000071727De22E5E9d8BAf0edAc6f37da032);

    function run() external {
        bytes memory expandedPubkey = vm.parseBytes(string(abi.encodePacked(
            "0x",
            vm.readFile("script/testnet-data/expanded_pubkey.hex")
        )));

        vm.startBroadcast();

        ZKNOX_dilithium verifier = new ZKNOX_dilithium();
        console.log("verifier:", address(verifier));

        PQAccountFactory factory = new PQAccountFactory(ENTRY_POINT, IPQVerifier(address(verifier)));
        console.log("factory:", address(factory));

        PQAccount account = factory.createAccount(expandedPubkey, 0);
        console.log("account:", address(account));

        vm.stopBroadcast();
    }
}
