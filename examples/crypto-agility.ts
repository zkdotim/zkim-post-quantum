/**
 * Crypto-Agility Example
 * Algorithm suite abstraction for future-proofing
 *
 * This example demonstrates:
 * - Crypto-agility service usage
 * - Algorithm suite management
 * - Operations through crypto-agility abstraction
 * - Future-proofing for algorithm updates
 */

import { getZKIMCryptoAgilityService } from "../src/services/crypto-agility-service";

async function main() {
  console.log("=== Crypto-Agility Framework Example ===\n");

  // Initialize crypto-agility service
  const agilityService = await getZKIMCryptoAgilityService();
  await agilityService.initialize();
  console.log("✓ Crypto-agility service initialized\n");

  // ============================================================================
  // Current Algorithm Suite
  // ============================================================================

  console.log("--- Current Algorithm Suite ---");
  const suite = agilityService.getCurrentSuite();
  console.log(`Version: ${suite.version}`);
  console.log(`KEM: ${suite.kem}`);
  console.log(`Signature: ${suite.sig}`);
  console.log(`AEAD: ${suite.aead}`);
  console.log(`Hash: ${suite.hash}`);
  console.log(`KDF: ${suite.kdf}\n`);

  // ============================================================================
  // Algorithm Information
  // ============================================================================

  console.log("--- Algorithm Information ---");
  const info = agilityService.getAlgorithmInfo();
  console.log(`KEM: ${info.kem.name} (${info.kem.standard})`);
  console.log(`Signature: ${info.sig.name} (${info.sig.standard})`);
  console.log(`AEAD: ${info.aead.name}`);
  console.log(`Hash: ${info.hash.name}\n`);

  // ============================================================================
  // Supported Algorithms
  // ============================================================================

  console.log("--- Supported Algorithms ---");
  const supported = agilityService.getSupportedAlgorithms();
  console.log(`KEM algorithms: ${supported.kem.join(", ")}`);
  console.log(`Signature algorithms: ${supported.sig.join(", ")}`);
  console.log(`AEAD algorithms: ${supported.aead.join(", ")}`);
  console.log(`Hash algorithms: ${supported.hash.join(", ")}\n`);

  // ============================================================================
  // Key Exchange via Crypto-Agility
  // ============================================================================

  console.log("--- Key Exchange (via Crypto-Agility) ---");
  const kemKeyPair = agilityService.generateKEMKeyPair();
  console.log(`✓ Generated ${kemKeyPair.algorithm} key pair`);

  const encapsulation = agilityService.encapsulate(kemKeyPair.publicKey);
  console.log(`✓ Encapsulated shared secret`);

  const decapsulated = agilityService.decapsulate(
    encapsulation.cipherText,
    kemKeyPair.secretKey
  );
  console.log(`✓ Decapsulated shared secret`);

  const exchangeSuccess =
    Array.from(encapsulation.sharedSecret).every(
      (byte, index) => byte === decapsulated[index]
    ) && encapsulation.sharedSecret.length === decapsulated.length;

  if (exchangeSuccess) {
    console.log("✓ Key exchange successful via crypto-agility service\n");
  } else {
    console.log("✗ Key exchange failed\n");
  }

  // ============================================================================
  // Digital Signatures via Crypto-Agility
  // ============================================================================

  console.log("--- Digital Signatures (via Crypto-Agility) ---");
  const signingKeyPair = agilityService.generateSigningKeyPair();
  console.log(`✓ Generated ${signingKeyPair.algorithm} signing key pair`);

  const message = new TextEncoder().encode("Crypto-agility test message");
  const signature = agilityService.sign(message, signingKeyPair.secretKey);
  console.log(`✓ Signed message with ${signature.algorithm}`);

  const isValid = agilityService.verify(
    message,
    signature.signature,
    signingKeyPair.publicKey
  );

  if (isValid) {
    console.log("✓ Signature verified successfully via crypto-agility service\n");
  } else {
    console.log("✗ Signature verification failed\n");
  }

  // ============================================================================
  // Algorithm Detection
  // ============================================================================

  console.log("--- Algorithm Detection ---");
  const magic = agilityService.getMagicBytes();
  console.log(`Magic bytes: ${Array.from(magic).map((b) => `0x${b.toString(16).padStart(2, "0")}`).join(" ")}`);

  const detectedVersion = agilityService.detectSuiteFromMagic(magic);
  console.log(`Detected version: ${detectedVersion}`);

  const versionNumber = agilityService.getVersionNumber();
  console.log(`Current version number: ${versionNumber}`);

  const isSupported = agilityService.isVersionSupported(versionNumber);
  console.log(`Version supported: ${isSupported ? "Yes" : "No"}\n`);

  // ============================================================================
  // Future-Proofing
  // ============================================================================

  console.log("--- Future-Proofing ---");
  console.log("The crypto-agility framework allows for:");
  console.log("  • Algorithm suite updates without code changes");
  console.log("  • Support for multiple algorithm versions");
  console.log("  • Graceful migration to new algorithms");
  console.log("  • Backward compatibility with older suites\n");

  // ============================================================================
  // Cleanup
  // ============================================================================

  await agilityService.cleanup();
  console.log("=== Example Complete ===");
}

// Run example
main().catch((error) => {
  console.error("Error:", error);
  process.exit(1);
});
