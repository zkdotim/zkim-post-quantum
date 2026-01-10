/**
 * Key Exchange Example
 * ML-KEM-768 key exchange between two parties
 *
 * This example demonstrates:
 * - Key exchange between Alice and Bob
 * - Encapsulation and decapsulation
 * - Shared secret derivation
 */

import { getZKIMPostQuantumService } from "../src/services/post-quantum-service";

async function main() {
  console.log("=== Post-Quantum Key Exchange Example ===\n");

  // Initialize service
  const service = await getZKIMPostQuantumService();
  await service.initialize();
  console.log("✓ Service initialized\n");

  // ============================================================================
  // Scenario: Alice wants to send an encrypted message to Bob
  // ============================================================================

  console.log("--- Alice's Side ---");
  const aliceKeyPair = service.generateKEMKeyPair();
  console.log("✓ Alice generated her key pair");

  // In a real scenario, Bob would send his public key to Alice
  // For this example, we'll generate Bob's key pair here
  console.log("\n--- Bob's Side ---");
  const bobKeyPair = service.generateKEMKeyPair();
  console.log("✓ Bob generated his key pair");

  // Alice receives Bob's public key (e.g., via secure channel)
  const bobPublicKey = bobKeyPair.publicKey;
  console.log(`✓ Alice received Bob's public key (${bobPublicKey.length} bytes)`);

  // ============================================================================
  // Key Exchange: Alice → Bob
  // ============================================================================

  console.log("\n--- Key Exchange ---");

  // Alice encapsulates a shared secret using Bob's public key
  console.log("Alice: Encapsulating shared secret...");
  const encapsulation = service.encapsulate(bobPublicKey);
  console.log(`✓ Ciphertext: ${encapsulation.cipherText.length} bytes`);
  console.log(`✓ Shared secret: ${encapsulation.sharedSecret.length} bytes`);

  // Alice sends the ciphertext to Bob (e.g., via network)
  const ciphertext = encapsulation.cipherText;
  const aliceSharedSecret = encapsulation.sharedSecret;

  // Bob receives the ciphertext and decapsulates using his secret key
  console.log("\nBob: Decapsulating shared secret...");
  const bobSharedSecret = service.decapsulate(ciphertext, bobKeyPair.secretKey);
  console.log(`✓ Shared secret: ${bobSharedSecret.length} bytes`);

  // ============================================================================
  // Verification
  // ============================================================================

  console.log("\n--- Verification ---");
  const secretsMatch =
    Array.from(aliceSharedSecret).every(
      (byte, index) => byte === bobSharedSecret[index]
    ) && aliceSharedSecret.length === bobSharedSecret.length;

  if (secretsMatch) {
    console.log("✓ Shared secrets match!");
    console.log("✓ Key exchange successful");
    console.log("\nBoth parties now have the same shared secret.");
    console.log("This secret can be used for symmetric encryption (e.g., XChaCha20-Poly1305).");
  } else {
    console.log("✗ Shared secrets do not match!");
    console.log("✗ Key exchange failed");
  }

  // ============================================================================
  // Cleanup
  // ============================================================================

  await service.cleanup();
  console.log("\n=== Example Complete ===");
}

// Run example
main().catch((error) => {
  console.error("Error:", error);
  process.exit(1);
});
