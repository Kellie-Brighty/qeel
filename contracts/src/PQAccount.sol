// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import {BaseAccount} from "account-abstraction/core/BaseAccount.sol";
import {IEntryPoint} from "account-abstraction/interfaces/IEntryPoint.sol";
import {PackedUserOperation} from "account-abstraction/interfaces/PackedUserOperation.sol";
import {SIG_VALIDATION_FAILED} from "account-abstraction/core/Helpers.sol";
import {IPQVerifier} from "./interfaces/IPQVerifier.sol";
import {PQRecovery} from "./PQRecovery.sol";

/// @notice ERC-4337 account whose only signer is a post-quantum (ML-DSA-44) key.
/// No ECDSA path can validate a UserOp here, deliberately — see the build spec's rules.
contract PQAccount is BaseAccount, PQRecovery {
    IEntryPoint private immutable _entryPoint;
    // Fixed at deploy time, never swappable — a mutable verifier would be an
    // upgrade vector of exactly the kind the build spec's rules forbid.
    IPQVerifier public immutable verifier;
    bytes public ownerKey; // opaque key handle from IPQVerifier.setKey, e.g. an SSTORE2 pointer

    event OwnerKeyRotated(bytes newOwnerKey);

    constructor(IEntryPoint entryPoint_, IPQVerifier verifier_, bytes memory pubkey) {
        _entryPoint = entryPoint_;
        verifier = verifier_;
        ownerKey = verifier_.setKey(pubkey);
    }

    function entryPoint() public view override returns (IEntryPoint) {
        return _entryPoint;
    }

    /// @dev Called only by this account itself, via a UserOp it has already
    /// validated with the CURRENT key. Key rotation is per-chain by design —
    /// see the build spec: this must be run on every deployed chain.
    function rotateOwnerKey(bytes calldata newPubkey) external onlySelf {
        _setOwnerKey(newPubkey);
    }

    /// @dev PQRecovery calls this once a guardian-approved recovery clears its delay.
    function _setOwnerKey(bytes memory newPubkey) internal override {
        ownerKey = verifier.setKey(newPubkey);
        emit OwnerKeyRotated(ownerKey);
    }

    function execute(address target, uint256 value, bytes calldata data) external {
        _requireFromEntryPoint();
        _call(target, value, data);
    }

    function executeBatch(address[] calldata targets, uint256[] calldata values, bytes[] calldata datas)
        external
    {
        _requireFromEntryPoint();
        require(targets.length == values.length && targets.length == datas.length, "PQAccount: length mismatch");
        for (uint256 i = 0; i < targets.length; i++) {
            _call(targets[i], values[i], datas[i]);
        }
    }

    function _call(address target, uint256 value, bytes memory data) internal {
        (bool success, bytes memory result) = target.call{value: value}(data);
        if (!success) {
            assembly {
                revert(add(result, 32), mload(result))
            }
        }
    }

    function _validateSignature(PackedUserOperation calldata userOp, bytes32 userOpHash)
        internal
        view
        override
        returns (uint256 validationData)
    {
        bytes4 magic = verifier.verify(ownerKey, userOpHash, userOp.signature);
        if (magic != IPQVerifier.verify.selector) {
            return SIG_VALIDATION_FAILED;
        }
        return 0;
    }

    receive() external payable {}
}
