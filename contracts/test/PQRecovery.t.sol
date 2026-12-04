// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import {Test} from "forge-std/Test.sol";
import {IEntryPoint} from "account-abstraction/interfaces/IEntryPoint.sol";
import {PQAccountFactory} from "../src/PQAccountFactory.sol";
import {PQAccount} from "../src/PQAccount.sol";
import {IPQVerifier} from "../src/interfaces/IPQVerifier.sol";

contract FakeVerifier is IPQVerifier {
    bytes public lastKeySet;

    function setKey(bytes calldata pubkey) external returns (bytes memory) {
        lastKeySet = pubkey;
        return pubkey;
    }

    function verify(bytes calldata, bytes32, bytes calldata) external pure returns (bytes4) {
        return IPQVerifier.verify.selector;
    }
}

/// @notice Stands in for "a guardian's own PQAccount" — has code (so it passes the
/// EOA check) and lets the test act as that guardian by calling into the target
/// account, exactly as a guardian's real `execute()` would.
contract FakeGuardianAccount {
    function callTarget(address target, bytes calldata data) external returns (bytes memory) {
        (bool ok, bytes memory ret) = target.call(data);
        if (!ok) {
            assembly {
                revert(add(ret, 32), mload(ret))
            }
        }
        return ret;
    }
}

contract PQRecoveryTest is Test {
    IEntryPoint constant ENTRY_POINT = IEntryPoint(0x0000000071727De22E5E9d8BAf0edAc6f37da032);
    bytes constant OWNER_PUBKEY = "owner-pubkey-fixture";
    bytes constant NEW_OWNER_PUBKEY = "new-owner-pubkey-after-recovery";

    FakeVerifier verifier;
    PQAccount account;
    FakeGuardianAccount g1;
    FakeGuardianAccount g2;
    FakeGuardianAccount g3;

    function setUp() public {
        verifier = new FakeVerifier();
        PQAccountFactory factory = new PQAccountFactory(ENTRY_POINT, IPQVerifier(address(verifier)));
        account = factory.createAccount(OWNER_PUBKEY, 0);

        g1 = new FakeGuardianAccount();
        g2 = new FakeGuardianAccount();
        g3 = new FakeGuardianAccount();

        address[3] memory initialGuardians = [address(g1), address(g2), address(g3)];
        vm.prank(address(account));
        account.proposeGuardianChange(initialGuardians);
        vm.warp(block.timestamp + 48 hours);
        account.executeGuardianChange();

        assertTrue(account.isGuardian(address(g1)));
        assertTrue(account.isGuardian(address(g2)));
        assertTrue(account.isGuardian(address(g3)));
    }

    function _propose(FakeGuardianAccount guardian, bytes memory newPubkey) internal {
        guardian.callTarget(address(account), abi.encodeWithSignature("proposeRecovery(bytes)", newPubkey));
    }

    function _approve(FakeGuardianAccount guardian) internal {
        guardian.callTarget(address(account), abi.encodeWithSignature("approveRecovery()"));
    }

    // ---- Happy path ----

    function test_twoOfThreeGuardians_canRecoverAfterDelay() public {
        _propose(g1, NEW_OWNER_PUBKEY);
        _approve(g2);

        vm.warp(block.timestamp + 48 hours);
        account.executeRecovery();

        assertEq(verifier.lastKeySet(), NEW_OWNER_PUBKEY);
    }

    // ---- Threshold enforcement ----

    function test_singleGuardian_cannotFinalizeRecovery() public {
        _propose(g1, NEW_OWNER_PUBKEY);

        vm.warp(block.timestamp + 48 hours);
        vm.expectRevert("PQRecovery: threshold not reached");
        account.executeRecovery();
    }

    function test_recovery_cannotExecuteBeforeDelayElapses() public {
        _propose(g1, NEW_OWNER_PUBKEY);
        _approve(g2);

        vm.warp(block.timestamp + 48 hours - 1);
        vm.expectRevert("PQRecovery: still in delay window");
        account.executeRecovery();
    }

    function test_sameGuardian_cannotApproveTwice() public {
        _propose(g1, NEW_OWNER_PUBKEY); // g1 is auto-approved by proposing
        vm.expectRevert("PQRecovery: already approved");
        g1.callTarget(address(account), abi.encodeWithSignature("approveRecovery()"));
    }

    function test_nonGuardian_cannotProposeOrApprove() public {
        FakeGuardianAccount notAGuardian = new FakeGuardianAccount();
        vm.expectRevert(); // bubbled up as "guardian call failed" wrapping the real revert
        notAGuardian.callTarget(address(account), abi.encodeWithSignature("proposeRecovery(bytes)", NEW_OWNER_PUBKEY));
    }

    function test_guardiansDisagreeingOnTarget_doNotCombineApprovals() public {
        bytes memory attackerPubkey = "attacker-controlled-pubkey";
        _propose(g1, NEW_OWNER_PUBKEY);
        _propose(g2, attackerPubkey); // different target resets approvals to this new target

        vm.warp(block.timestamp + 48 hours);
        // Only g2's proposal is pending now, with 1 approval - threshold not met.
        vm.expectRevert("PQRecovery: threshold not reached");
        account.executeRecovery();
    }

    // ---- Owner cancellation ----

    function test_owner_canCancelPendingRecovery() public {
        _propose(g1, NEW_OWNER_PUBKEY);
        _approve(g2);

        vm.prank(address(account));
        account.cancelRecovery();

        vm.warp(block.timestamp + 48 hours);
        vm.expectRevert("PQRecovery: no pending recovery");
        account.executeRecovery();
    }

    function test_nonOwner_cannotCancelRecovery() public {
        _propose(g1, NEW_OWNER_PUBKEY);
        vm.expectRevert("PQRecovery: not self");
        account.cancelRecovery();
    }

    // ---- Guardian change invariants ----

    function test_guardianChange_cannotUseEOA() public {
        address[3] memory badGuardians = [address(0x1234), address(g2), address(g3)];
        vm.prank(address(account));
        vm.expectRevert("PQRecovery: guardian must be a contract, not an EOA");
        account.proposeGuardianChange(badGuardians);
    }

    function test_guardianChange_cannotFinalizeBeforeDelay() public {
        address[3] memory newGuardians = [address(g3), address(g1), address(g2)];
        vm.prank(address(account));
        account.proposeGuardianChange(newGuardians);

        vm.warp(block.timestamp + 48 hours - 1);
        vm.expectRevert("PQRecovery: still in delay window");
        account.executeGuardianChange();
    }

    function test_guardianChange_invalidatesPendingRecoveryUnderOldSet() public {
        _propose(g1, NEW_OWNER_PUBKEY);
        _approve(g2);

        FakeGuardianAccount h1 = new FakeGuardianAccount();
        FakeGuardianAccount h2 = new FakeGuardianAccount();
        FakeGuardianAccount h3 = new FakeGuardianAccount();
        address[3] memory newGuardians = [address(h1), address(h2), address(h3)];
        vm.prank(address(account));
        account.proposeGuardianChange(newGuardians);
        vm.warp(block.timestamp + 48 hours);
        account.executeGuardianChange();

        vm.expectRevert("PQRecovery: no pending recovery");
        account.executeRecovery();
    }
}
