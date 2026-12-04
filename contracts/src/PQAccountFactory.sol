// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import {IEntryPoint} from "account-abstraction/interfaces/IEntryPoint.sol";
import {PQAccount} from "./PQAccount.sol";
import {IPQVerifier} from "./interfaces/IPQVerifier.sol";

/// @notice Deploys PQAccounts via CREATE2. For a given (factory address, verifier,
/// pubkey), the computed account address is identical on every chain — but that
/// requires THIS factory to also sit at the same address on every chain (deploy it
/// via a deterministic deployer, e.g. the canonical CREATE2 factory, with the same
/// deployer nonce/salt on both BSC and Elysium). See the build spec.
contract PQAccountFactory {
    IEntryPoint public immutable entryPoint;
    IPQVerifier public immutable verifier;

    constructor(IEntryPoint entryPoint_, IPQVerifier verifier_) {
        entryPoint = entryPoint_;
        verifier = verifier_;
    }

    function getAddress(bytes memory pubkey, uint256 salt) public view returns (address) {
        return Create2.computeAddress(
            bytes32(salt), keccak256(_initCode(pubkey)), address(this)
        );
    }

    function createAccount(bytes memory pubkey, uint256 salt) external returns (PQAccount account) {
        address predicted = getAddress(pubkey, salt);
        if (predicted.code.length > 0) {
            return PQAccount(payable(predicted));
        }
        account = new PQAccount{salt: bytes32(salt)}(entryPoint, verifier, pubkey);
        require(address(account) == predicted, "PQAccountFactory: address mismatch");
    }

    function _initCode(bytes memory pubkey) internal view returns (bytes memory) {
        return abi.encodePacked(
            type(PQAccount).creationCode, abi.encode(entryPoint, verifier, pubkey)
        );
    }
}

/// @dev Minimal CREATE2 address computation (avoids pulling in OZ just for this).
library Create2 {
    function computeAddress(bytes32 salt, bytes32 bytecodeHash, address deployer)
        internal
        pure
        returns (address addr)
    {
        assembly {
            let ptr := mload(0x40)
            mstore(add(ptr, 0x40), bytecodeHash)
            mstore(add(ptr, 0x20), salt)
            mstore(ptr, deployer)
            let start := add(ptr, 0x0b)
            mstore8(start, 0xff)
            addr := and(keccak256(start, 85), 0xffffffffffffffffffffffffffffffffffffffff)
        }
    }
}
