// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

/// @notice ERC-7913-style signature verifier. PQAccount depends only on this —
/// swapping the post-quantum scheme never touches account or factory code.
interface IPQVerifier {
    /// @notice Stores `pubkey` on-chain (e.g. via SSTORE2) and returns the
    /// opaque `key` bytes to pass into `verify` from then on.
    function setKey(bytes calldata pubkey) external returns (bytes memory key);

    /// @notice MUST return this selector if `signature` is a valid signature
    /// of `hash` under `key`. MUST return 0xffffffff otherwise (never revert
    /// on an invalid signature — PQAccount relies on that to fail validation
    /// cleanly rather than reverting the whole UserOp).
    function verify(bytes calldata key, bytes32 hash, bytes calldata signature)
        external
        view
        returns (bytes4);
}
