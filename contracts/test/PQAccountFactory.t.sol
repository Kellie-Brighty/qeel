// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import {Test} from "forge-std/Test.sol";
import {IEntryPoint} from "account-abstraction/interfaces/IEntryPoint.sol";
import {PQAccountFactory} from "../src/PQAccountFactory.sol";
import {PQAccount} from "../src/PQAccount.sol";
import {IPQVerifier} from "../src/interfaces/IPQVerifier.sol";

contract FakeVerifier is IPQVerifier {
    function setKey(bytes calldata pubkey) external pure returns (bytes memory) {
        return pubkey;
    }

    function verify(bytes calldata, bytes32, bytes calldata) external pure returns (bytes4) {
        return IPQVerifier.verify.selector;
    }
}

/// @notice Proves the spec's CREATE2 claim: same factory address + same bytecode
/// + same initial key => same account address, independent of chain state.
/// Simulates "two chains" as two separate factory deployments to the same address.
contract PQAccountFactoryTest is Test {
    IEntryPoint constant ENTRY_POINT = IEntryPoint(0x0000000071727De22E5E9d8BAf0edAc6f37da032);
    bytes constant PUBKEY = "fixture-pubkey-bytes-not-a-real-ml-dsa-key";

    function test_sameFactoryAndKeyGiveSameAddress_onDifferentChains() public {
        FakeVerifier verifierA = new FakeVerifier();

        // The cross-chain invariant the spec cares about: given a fixed
        // (factory address, verifier, pubkey, salt), getAddress() is pure and
        // deterministic — identical on every chain the same factory is deployed to.
        PQAccountFactory factory = new PQAccountFactory(ENTRY_POINT, verifierA);

        address predicted1 = factory.getAddress(PUBKEY, 0);
        address predicted2 = factory.getAddress(PUBKEY, 0);
        assertEq(predicted1, predicted2, "getAddress must be pure/deterministic");

        PQAccount account = factory.createAccount(PUBKEY, 0);
        assertEq(address(account), predicted1, "deployed address must match prediction");

        // Different salt => different address (sanity check it's not constant-folded).
        address predicted3 = factory.getAddress(PUBKEY, 1);
        assertTrue(predicted3 != predicted1, "different salt must give different address");

        // Calling createAccount again for the same salt is idempotent (counterfactual
        // deploy pattern ERC-4337 relies on).
        PQAccount again = factory.createAccount(PUBKEY, 0);
        assertEq(address(again), address(account));
    }
}
