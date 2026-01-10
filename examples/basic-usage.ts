/**
 * Basic Usage Example
 * Simple key generation and basic operations
 *
 * This example demonstrates:
 * - Service initialization
 * - Key pair generation (KEM and DSA)
 * - Basic operations
 */

import { getZKIMPostQuantumService } from "../src/services/post-quantum-service";

async function main() {
  console.log("=== Basic Post-Quantum Cryptography Usage ===\n");

  // 1. Get service instance (singleton pattern)
  console.log("1. Initializing service...");
  const service = await getZKIMPostQuantumService();
  await service.initialize();
  console.log("   ✓ Service initialized\n");

  // 2. Generate ML-KEM-768 key pair for key exchange
  console.log("2. Generating ML-KEM-768 key pair...");
  const kemKeyPair = service.generateKEMKeyPair();
  console.log(`   ✓ Public key: ${kemKeyPair.publicKey.length} bytes`);
  console.log(`   ✓ Secret key: ${kemKeyPair.secretKey.length} bytes`);
  console.log(`   ✓ Algorithm: ${kemKeyPair.algorithm}`);
  console.log(`   ✓ Standard: ${kemKeyPair.standard}\n`);

  // 3. Generate ML-DSA-65 key pair for digital signatures
  console.log("3. Generating ML-DSA-65 key pair...");
  const dsaKeyPair = service.generateDSAKeyPair();
  console.log(`   ✓ Public key: ${dsaKeyPair.publicKey.length} bytes`);
  console.log(`   ✓ Secret key: ${dsaKeyPair.secretKey.length} bytes`);
  console.log(`   ✓ Algorithm: ${dsaKeyPair.algorithm}`);
  console.log(`   ✓ Standard: ${dsaKeyPair.standard}\n`);

  // 4. Get algorithm information
  console.log("4. Algorithm information:");
  const info = service.getAlgorithmInfo();
  console.log(`   KEM: ${info.kem.name} (${info.kem.standard})`);
  console.log(`   DSA: ${info.dsa.name} (${info.dsa.standard})\n`);

  // 5. Cleanup
  console.log("5. Cleaning up...");
  await service.cleanup();
  console.log("   ✓ Service cleaned up\n");

  console.log("=== Example Complete ===");
}

// Run example
main().catch((error) => {
  console.error("Error:", error);
  process.exit(1);
});
