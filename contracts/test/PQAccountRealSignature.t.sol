// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import {Test} from "forge-std/Test.sol";
import {IEntryPoint} from "account-abstraction/interfaces/IEntryPoint.sol";
import {PackedUserOperation} from "account-abstraction/interfaces/PackedUserOperation.sol";
import {SIG_VALIDATION_FAILED} from "account-abstraction/core/Helpers.sol";
import {PQAccount} from "../src/PQAccount.sol";
import {PQAccountFactory} from "../src/PQAccountFactory.sol";
import {ZKNOX_dilithium} from "ETHDILITHIUM/src/ZKNOX_dilithium.sol";
import {PythonSigner} from "ETHDILITHIUM/src/ZKNOX_PythonSigner.sol";
import {Constants} from "ETHDILITHIUM/test/seed.sol";
import {IPQVerifier} from "../src/interfaces/IPQVerifier.sol";

/// @notice End-to-end: a REAL ML-DSA-44 (NIST-compliant variant) keypair signs a
/// real userOpHash, and PQAccount.validateUserOp accepts it through the exact
/// production path (PQAccount -> IPQVerifier -> ZKNOX_dilithium -> SSTORE2 key).
/// NIST-compliant, not the EVM-friendly variant: client signing uses the noble
/// post-quantum library directly, with no hand-rolled PQC code. See README.
contract PQAccountRealSignatureTest is Test {
    IEntryPoint constant ENTRY_POINT = IEntryPoint(0x0000000071727De22E5E9d8BAf0edAc6f37da032);
    string constant PYTHONREF = "lib/ETHDILITHIUM/pythonref";

    ZKNOX_dilithium verifier;
    PythonSigner pythonSigner;
    PQAccountFactory factory;
    PQAccount account;

    function setUp() public {
        verifier = new ZKNOX_dilithium();
        pythonSigner = new PythonSigner();
        factory = new PQAccountFactory(ENTRY_POINT, IPQVerifier(address(verifier)));

        bytes memory pubkey = pythonSigner.getPubKey(PYTHONREF, "NIST", Constants.SEED_POSTQUANTUM_STR);
        account = factory.createAccount(pubkey, 0);
    }

    function _sign(bytes32 hash) internal returns (bytes memory sig) {
        (bytes memory cTilde, bytes memory z, bytes memory h) =
            pythonSigner.sign(PYTHONREF, vm.toString(hash), "NIST", Constants.SEED_POSTQUANTUM_STR);
        sig = abi.encodePacked(cTilde, z, h);
    }

    function _userOp(bytes memory signature) internal view returns (PackedUserOperation memory) {
        return PackedUserOperation({
            sender: address(account),
            nonce: 0,
            initCode: "",
            callData: "",
            accountGasLimits: bytes32(0),
            preVerificationGas: 0,
            gasFees: bytes32(0),
            paymasterAndData: "",
            signature: signature
        });
    }

    function test_realMLDSASignature_validatesThroughPQAccount() public {
        bytes32 userOpHash = keccak256("qeel phase 2: send 0.01 BNB to bob");
        bytes memory sig = _sign(userOpHash);

        vm.prank(address(ENTRY_POINT));
        uint256 validationData = account.validateUserOp(_userOp(sig), userOpHash, 0);

        assertEq(validationData, 0, "real ML-DSA-44 signature must validate");
    }

    function test_tamperedSignature_isRejected() public {
        bytes32 userOpHash = keccak256("qeel phase 2: send 0.01 BNB to bob");
        bytes memory sig = _sign(userOpHash);
        sig[100] = sig[100] == 0xff ? bytes1(0x00) : bytes1(0xff); // flip a byte inside z

        vm.prank(address(ENTRY_POINT));
        uint256 validationData = account.validateUserOp(_userOp(sig), userOpHash, 0);

        assertEq(validationData, SIG_VALIDATION_FAILED, "tampered signature must fail validation");
    }

    function test_signatureForWrongHash_isRejected() public {
        bytes32 signedHash = keccak256("qeel phase 2: send 0.01 BNB to bob");
        bytes32 differentHash = keccak256("qeel phase 2: send 100 BNB to attacker");
        bytes memory sig = _sign(signedHash);

        vm.prank(address(ENTRY_POINT));
        uint256 validationData = account.validateUserOp(_userOp(sig), differentHash, 0);

        assertEq(validationData, SIG_VALIDATION_FAILED, "signature must not transfer to a different hash");
    }

    function test_onlyEntryPointCanCallValidateUserOp() public {
        bytes32 userOpHash = keccak256("qeel phase 2: send 0.01 BNB to bob");
        bytes memory sig = _sign(userOpHash);

        vm.expectRevert("account: not from EntryPoint");
        account.validateUserOp(_userOp(sig), userOpHash, 0);
    }
}
