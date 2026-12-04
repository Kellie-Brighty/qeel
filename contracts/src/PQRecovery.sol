// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import {IPQVerifier} from "./interfaces/IPQVerifier.sol";

/// @notice Guardian-based social recovery, per the build spec:
/// 3 guardians, threshold 2, each approves in its own transaction, 48h delay
/// before a recovery or a guardian-set change takes effect, owner can cancel
/// either while pending. Guardians must be contracts (PQAccounts), never EOAs.
abstract contract PQRecovery {
    uint256 public constant GUARDIAN_THRESHOLD = 2;
    uint256 public constant RECOVERY_DELAY = 48 hours;

    address[3] public guardians;

    struct RecoveryRequest {
        bytes newOwnerPubkey;
        uint256 approvals;
        uint256 readyAt; // 0 until threshold is reached
        bool active;
    }

    struct GuardianChangeRequest {
        address[3] newGuardians;
        uint256 readyAt;
        bool active;
    }

    RecoveryRequest public pendingRecovery;
    mapping(address guardian => bool approved) public recoveryApprovedBy;

    GuardianChangeRequest public pendingGuardianChange;

    event RecoveryProposed(address indexed guardian, bytes newOwnerPubkey);
    event RecoveryApproved(address indexed guardian, uint256 approvals, uint256 readyAt);
    event RecoveryExecuted(bytes newOwnerKey);
    event RecoveryCancelled();
    event GuardianChangeProposed(address[3] newGuardians, uint256 readyAt);
    event GuardianChangeExecuted(address[3] newGuardians);
    event GuardianChangeCancelled();

    modifier onlySelf() {
        require(msg.sender == address(this), "PQRecovery: not self");
        _;
    }

    modifier onlyGuardian() {
        require(isGuardian(msg.sender), "PQRecovery: not a guardian");
        _;
    }

    function isGuardian(address who) public view returns (bool) {
        return who != address(0) && (who == guardians[0] || who == guardians[1] || who == guardians[2]);
    }

    /// @dev Implemented by PQAccount: swaps the owner's verification key.
    function _setOwnerKey(bytes memory newPubkey) internal virtual;

    // ---- Recovery (guardian-initiated, owner can cancel) ----

    /// @notice A guardian starts (or re-signals support for) recovering to `newOwnerPubkey`.
    /// Each guardian calls this from ITS OWN account — msg.sender is the guardian's
    /// address, authenticated upstream by that account's own ERC-4337 validation.
    function proposeRecovery(bytes calldata newOwnerPubkey) external onlyGuardian {
        if (!pendingRecovery.active || keccak256(pendingRecovery.newOwnerPubkey) != keccak256(newOwnerPubkey)) {
            // A new target resets approvals — two guardians must agree on the SAME new key.
            pendingRecovery =
                RecoveryRequest({newOwnerPubkey: newOwnerPubkey, approvals: 0, readyAt: 0, active: true});
            recoveryApprovedBy[guardians[0]] = false;
            recoveryApprovedBy[guardians[1]] = false;
            recoveryApprovedBy[guardians[2]] = false;
            emit RecoveryProposed(msg.sender, newOwnerPubkey);
        }
        _approveRecovery();
    }

    /// @notice A second (distinct) guardian approves the pending recovery target.
    function approveRecovery() external onlyGuardian {
        require(pendingRecovery.active, "PQRecovery: no pending recovery");
        _approveRecovery();
    }

    function _approveRecovery() internal {
        require(!recoveryApprovedBy[msg.sender], "PQRecovery: already approved");
        recoveryApprovedBy[msg.sender] = true;
        pendingRecovery.approvals += 1;
        if (pendingRecovery.approvals >= GUARDIAN_THRESHOLD && pendingRecovery.readyAt == 0) {
            pendingRecovery.readyAt = block.timestamp + RECOVERY_DELAY;
        }
        emit RecoveryApproved(msg.sender, pendingRecovery.approvals, pendingRecovery.readyAt);
    }

    /// @notice Anyone may finalize once the threshold is met and the delay has passed —
    /// there is nothing secret in doing so, and it must not depend on a guardian
    /// (or the now-displaced owner) being cooperative.
    function executeRecovery() external {
        require(pendingRecovery.active, "PQRecovery: no pending recovery");
        require(pendingRecovery.readyAt != 0, "PQRecovery: threshold not reached");
        require(block.timestamp >= pendingRecovery.readyAt, "PQRecovery: still in delay window");

        bytes memory newPubkey = pendingRecovery.newOwnerPubkey;
        delete pendingRecovery;
        _setOwnerKey(newPubkey);
        emit RecoveryExecuted(newPubkey);
    }

    /// @notice The current owner cancels a pending recovery at any time before execution —
    /// this is the owner's defense if guardians are colluding or coerced.
    function cancelRecovery() external onlySelf {
        require(pendingRecovery.active, "PQRecovery: no pending recovery");
        delete pendingRecovery;
        emit RecoveryCancelled();
    }

    // ---- Guardian set changes (owner-initiated, also delayed) ----

    function proposeGuardianChange(address[3] calldata newGuardians) external onlySelf {
        for (uint256 i = 0; i < 3; i++) {
            require(newGuardians[i].code.length > 0, "PQRecovery: guardian must be a contract, not an EOA");
        }
        pendingGuardianChange =
            GuardianChangeRequest({newGuardians: newGuardians, readyAt: block.timestamp + RECOVERY_DELAY, active: true});
        emit GuardianChangeProposed(newGuardians, pendingGuardianChange.readyAt);
    }

    function executeGuardianChange() external {
        require(pendingGuardianChange.active, "PQRecovery: no pending guardian change");
        require(block.timestamp >= pendingGuardianChange.readyAt, "PQRecovery: still in delay window");
        guardians = pendingGuardianChange.newGuardians;
        delete pendingGuardianChange;
        // A guardian-set change invalidates any recovery approved under the old set.
        if (pendingRecovery.active) {
            delete pendingRecovery;
            emit RecoveryCancelled();
        }
        emit GuardianChangeExecuted(guardians);
    }

    function cancelGuardianChange() external onlySelf {
        require(pendingGuardianChange.active, "PQRecovery: no pending guardian change");
        delete pendingGuardianChange;
        emit GuardianChangeCancelled();
    }
}
