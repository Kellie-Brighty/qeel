// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import {Test} from "forge-std/Test.sol";
import {IEntryPoint} from "account-abstraction/interfaces/IEntryPoint.sol";
import {PackedUserOperation} from "account-abstraction/interfaces/PackedUserOperation.sol";
import {SIG_VALIDATION_FAILED} from "account-abstraction/core/Helpers.sol";
import {PQAccount} from "../src/PQAccount.sol";
import {PQAccountFactory} from "../src/PQAccountFactory.sol";
import {ZKNOX_dilithium} from "ETHDILITHIUM/src/ZKNOX_dilithium.sol";
import {IPQVerifier} from "../src/interfaces/IPQVerifier.sol";

/// @notice The other half of the real-signature test: this time the keypair
/// and signature come from packages/core's actual TypeScript signing path
/// (noble's post-quantum library, the same code the web app will use), not
/// the Python reference signer. Only the public-key expansion step still goes through
/// Python (reusing dilithium_py's tested internals) — see
/// contracts/tooling/expand_raw_pubkey.py and its own cross-check script.
contract PQAccountTypeScriptSignatureTest is Test {
    IEntryPoint constant ENTRY_POINT = IEntryPoint(0x0000000071727De22E5E9d8BAf0edAc6f37da032);
    string constant PYTHON = "lib/ETHDILITHIUM/pythonref/myenv/bin/python";
    string constant EXPANDER = "lib/ETHDILITHIUM/pythonref/expand_raw_pubkey.py";
    string constant NODE_SIGNER = "../packages/core/scripts/sign_for_test.mjs";

    struct TSSignature {
        bytes publicKey; // raw 1312-byte ML-DSA-44 public key
        bytes signature; // 2420-byte signature
    }

    function _signInTypeScript(bytes32 seed, bytes32 message) internal returns (TSSignature memory) {
        string[] memory cmds = new string[](4);
        cmds[0] = "node";
        cmds[1] = NODE_SIGNER;
        cmds[2] = vm.toString(seed);
        cmds[3] = vm.toString(message);
        string memory json = string(vm.ffi(cmds));
        return TSSignature({
            publicKey: vm.parseJsonBytes(json, ".publicKey"),
            signature: vm.parseJsonBytes(json, ".signature")
        });
    }

    function _expandPubkey(bytes memory rawPubkey) internal returns (bytes memory) {
        string[] memory cmds = new string[](4);
        cmds[0] = PYTHON;
        cmds[1] = EXPANDER;
        cmds[2] = "NIST";
        cmds[3] = _toHexNoPrefix(rawPubkey);
        return vm.ffi(cmds);
    }

    function _toHexNoPrefix(bytes memory data) internal pure returns (string memory) {
        bytes memory hexChars = "0123456789abcdef";
        bytes memory out = new bytes(data.length * 2);
        for (uint256 i = 0; i < data.length; i++) {
            out[2 * i] = hexChars[uint8(data[i]) >> 4];
            out[2 * i + 1] = hexChars[uint8(data[i]) & 0x0f];
        }
        return string(out);
    }

    function test_typeScriptSignedMessage_validatesThroughPQAccount() public {
        bytes32 seed = keccak256("qeel phase 3 test seed");
        bytes32 userOpHash = keccak256("qeel phase 3: a real UserOp, signed by packages/core");

        TSSignature memory ts = _signInTypeScript(seed, userOpHash);
        assertEq(ts.publicKey.length, 1312, "noble's raw ML-DSA-44 public key is 1312 bytes");
        assertEq(ts.signature.length, 2420, "ML-DSA-44 signature is 2420 bytes");

        bytes memory expandedPubkey = _expandPubkey(ts.publicKey);

        ZKNOX_dilithium verifier = new ZKNOX_dilithium();
        PQAccountFactory factory = new PQAccountFactory(ENTRY_POINT, IPQVerifier(address(verifier)));
        PQAccount account = factory.createAccount(expandedPubkey, 0);

        PackedUserOperation memory userOp = PackedUserOperation({
            sender: address(account),
            nonce: 0,
            initCode: "",
            callData: "",
            accountGasLimits: bytes32(0),
            preVerificationGas: 0,
            gasFees: bytes32(0),
            paymasterAndData: "",
            signature: ts.signature
        });

        vm.prank(address(ENTRY_POINT));
        uint256 validationData = account.validateUserOp(userOp, userOpHash, 0);

        assertEq(validationData, 0, "a signature made by packages/core's TypeScript signer must validate on-chain");
    }
}
