/**
 * Message Signing Example
 * ML-DSA-65 digital signatures for message authentication
 *
 * This example demonstrates:
 * - Key pair generation for signing
 * - Message signing
 * - Signature verification
 * - Invalid signature rejection
 */

import { getZKIMPostQuantumService } from "../src/services/post-quantum-service";

async function main() {
  console.log("=== Post-Quantum Message Signing Example ===\n");

  // Initialize service
  const service = await getZKIMPostQuantumService();
  await service.initialize();
  console.log("✓ Service initialized\n");

  // ============================================================================
  // Generate Signing Key Pair
  // ============================================================================

  console.log("--- Key Generation ---");
  const signingKeyPair = service.generateDSAKeyPair();
  console.log(`✓ Public key: ${signingKeyPair.publicKey.length} bytes`);
  console.log(`✓ Secret key: ${signingKeyPair.secretKey.length} bytes`);
  console.log(`✓ Algorithm: ${signingKeyPair.algorithm}`);
  console.log(`✓ Standard: ${signingKeyPair.standard}\n`);

  // ============================================================================
  // Sign a Message
  // ============================================================================

  console.log("--- Message Signing ---");
  const message = new TextEncoder().encode("Hello, Post-Quantum World!");
  console.log(`Message: "${new TextDecoder().decode(message)}"`);
  console.log(`Message length: ${message.length} bytes\n`);

  console.log("Signing message...");
  const signature = service.sign(message, signingKeyPair.secretKey);
  console.log(`✓ Signature: ${signature.signature.length} bytes`);
  console.log(`✓ Algorithm: ${signature.algorithm}\n`);

  // ============================================================================
  // Verify Signature
  // ============================================================================

  console.log("--- Signature Verification ---");
  console.log("Verifying signature with original message...");
  const isValid = service.verify(
    message,
    signature.signature,
    signingKeyPair.publicKey
  );

  if (isValid) {
    console.log("✓ Signature is valid!");
    console.log("✓ Message authenticity confirmed\n");
  } else {
    console.log("✗ Signature is invalid!");
    console.log("✗ Message authenticity failed\n");
  }

  // ============================================================================
  // Test Invalid Signature
  // ============================================================================

  console.log("--- Invalid Signature Test ---");
  const wrongMessage = new TextEncoder().encode("Modified message!");
  console.log(`Modified message: "${new TextDecoder().decode(wrongMessage)}"`);

  console.log("Verifying signature with modified message...");
  const isInvalid = service.verify(
    wrongMessage,
    signature.signature,
    signingKeyPair.publicKey
  );

  if (!isInvalid) {
    console.log("✓ Correctly rejected invalid signature");
    console.log("✓ Signature verification working as expected\n");
  } else {
    console.log("✗ Failed to reject invalid signature!");
    console.log("✗ Security issue detected\n");
  }

  // ============================================================================
  // Test Wrong Public Key
  // ============================================================================

  console.log("--- Wrong Public Key Test ---");
  const wrongKeyPair = service.generateDSAKeyPair();
  console.log("Verifying signature with wrong public key...");

  const isWrongKey = service.verify(
    message,
    signature.signature,
    wrongKeyPair.publicKey
  );

  if (!isWrongKey) {
    console.log("✓ Correctly rejected signature with wrong public key");
    console.log("✓ Signature verification working as expected\n");
  } else {
    console.log("✗ Failed to reject signature with wrong public key!");
    console.log("✗ Security issue detected\n");
  }

  // ============================================================================
  // Multiple Messages
  // ============================================================================

  console.log("--- Multiple Messages ---");
  const messages = [
    new TextEncoder().encode("Short message"),
    new TextEncoder().encode("Medium length message for testing"),
    new TextEncoder().encode("A".repeat(1000)), // Long message
  ];

  console.log(`Signing ${messages.length} messages...`);
  const signatures = messages.map((msg) =>
    service.sign(msg, signingKeyPair.secretKey)
  );

  console.log("Verifying all signatures...");
  const allValid = signatures.every((sig, index) =>
    service.verify(messages[index] ?? new Uint8Array(0), sig.signature, signingKeyPair.publicKey)
  );

  if (allValid) {
    console.log("✓ All signatures verified successfully");
    console.log("✓ Multiple message signing working correctly\n");
  } else {
    console.log("✗ Some signatures failed verification\n");
  }

  // ============================================================================
  // Cleanup
  // ============================================================================

  await service.cleanup();
  console.log("=== Example Complete ===");
}

// Run example
main().catch((error) => {
  console.error("Error:", error);
  process.exit(1);
});
