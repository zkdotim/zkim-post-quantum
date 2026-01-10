/**
 * Post-Quantum End-to-End Integration Tests
 * Comprehensive E2E tests for complete post-quantum cryptographic flows
 *
 * Tests cover:
 * - Complete key exchange flow
 * - Message signing and verification flow
 * - Serialization and deserialization flow
 * - Crypto-agility flow
 * - Multi-party scenarios
 */

import { describe, it, expect, beforeAll } from "@jest/globals";

import { getZKIMPostQuantumService } from "../../src/services/post-quantum-service";
import { getZKIMCryptoAgilityService } from "../../src/services/crypto-agility-service";
import {
  serializeMLKEMKeyPair,
  deserializeMLKEMKeyPair,
  serializeMLDSAKeyPair,
  deserializeMLDSAKeyPair,
} from "../../src/utils/post-quantum-utils";
import { ML_KEM_768_SIZES, ML_DSA_65_SIZES } from "../../src/types";

describe("Post-Quantum End-to-End Integration", () => {
  let pqService: Awaited<ReturnType<typeof getZKIMPostQuantumService>>;
  let agilityService: Awaited<ReturnType<typeof getZKIMCryptoAgilityService>>;

  beforeAll(async () => {
    pqService = await getZKIMPostQuantumService();
    await pqService.initialize();

    agilityService = await getZKIMCryptoAgilityService();
    await agilityService.initialize();
  });

  describe("Complete Key Exchange Flow", () => {
    it("should complete full key exchange between two parties", async () => {
      // Bob's side
      const bobKeyPair = pqService.generateKEMKeyPair();

      // Alice sends message to Bob
      const aliceToBob = pqService.encapsulate(bobKeyPair.publicKey);

      // Bob receives and decapsulates
      const bobSharedSecret = pqService.decapsulate(
        aliceToBob.cipherText,
        bobKeyPair.secretKey
      );

      // Both should have the same shared secret
      expect(bobSharedSecret).toEqual(aliceToBob.sharedSecret);
      expect(bobSharedSecret.length).toBe(ML_KEM_768_SIZES.SHARED_SECRET);
    });

    it("should complete bidirectional key exchange", async () => {
      const aliceKeyPair = pqService.generateKEMKeyPair();
      const bobKeyPair = pqService.generateKEMKeyPair();

      // Alice → Bob
      const aliceToBob = pqService.encapsulate(bobKeyPair.publicKey);
      const bobSecret = pqService.decapsulate(aliceToBob.cipherText, bobKeyPair.secretKey);

      // Bob → Alice
      const bobToAlice = pqService.encapsulate(aliceKeyPair.publicKey);
      const aliceSecret = pqService.decapsulate(bobToAlice.cipherText, aliceKeyPair.secretKey);

      // Both exchanges should work independently
      expect(bobSecret).toEqual(aliceToBob.sharedSecret);
      expect(aliceSecret).toEqual(bobToAlice.sharedSecret);
      expect(bobSecret).not.toEqual(aliceSecret); // Different shared secrets
    });
  });

  describe("Complete Signing Flow", () => {
    it("should complete full signing and verification flow", () => {
      const keyPair = pqService.generateDSAKeyPair();
      const message = new TextEncoder().encode("Hello, World! This is a test message.");

      // Sign message
      const signature = pqService.sign(message, keyPair.secretKey);

      expect(signature).toBeDefined();
      expect(signature.signature.length).toBe(ML_DSA_65_SIZES.SIGNATURE);
      expect(signature.algorithm).toBe("ML-DSA-65");

      // Verify signature
      const isValid = pqService.verify(message, signature.signature, keyPair.publicKey);

      expect(isValid).toBe(true);
    });

    it("should handle multiple messages with same key", () => {
      const keyPair = pqService.generateDSAKeyPair();
      const messages = [
        new TextEncoder().encode("Message 1"),
        new TextEncoder().encode("Message 2"),
        new TextEncoder().encode("Message 3"),
      ];

      messages.forEach((message) => {
        const signature = pqService.sign(message, keyPair.secretKey);
        const isValid = pqService.verify(message, signature.signature, keyPair.publicKey);

        expect(isValid).toBe(true);
      });
    });
  });

  describe("Serialization Flow", () => {
    it("should serialize and deserialize ML-KEM key pair", () => {
      const originalKeyPair = pqService.generateKEMKeyPair();

      // Serialize
      const serialized = serializeMLKEMKeyPair(originalKeyPair);

      expect(serialized).toBeDefined();
      expect(typeof serialized.publicKey).toBe("string");
      expect(typeof serialized.secretKey).toBe("string");
      expect(serialized.algorithm).toBe("ML-KEM-768");

      // Deserialize
      const deserialized = deserializeMLKEMKeyPair(serialized);

      expect(deserialized.publicKey).toEqual(originalKeyPair.publicKey);
      expect(deserialized.secretKey).toEqual(originalKeyPair.secretKey);
      expect(deserialized.algorithm).toBe(originalKeyPair.algorithm);
    });

    it("should serialize and deserialize ML-DSA key pair", () => {
      const originalKeyPair = pqService.generateDSAKeyPair();

      // Serialize
      const serialized = serializeMLDSAKeyPair(originalKeyPair);

      expect(serialized).toBeDefined();
      expect(typeof serialized.publicKey).toBe("string");
      expect(typeof serialized.secretKey).toBe("string");
      expect(serialized.algorithm).toBe("ML-DSA-65");

      // Deserialize
      const deserialized = deserializeMLDSAKeyPair(serialized);

      expect(deserialized.publicKey).toEqual(originalKeyPair.publicKey);
      expect(deserialized.secretKey).toEqual(originalKeyPair.secretKey);
      expect(deserialized.algorithm).toBe(originalKeyPair.algorithm);
    });

    it("should use serialized keys for operations", () => {
      // Generate and serialize key pair
      const originalKeyPair = pqService.generateKEMKeyPair();
      const serialized = serializeMLKEMKeyPair(originalKeyPair);

      // Deserialize and use
      const deserialized = deserializeMLKEMKeyPair(serialized);
      const encapsulation = pqService.encapsulate(deserialized.publicKey);
      const decapsulated = pqService.decapsulate(
        encapsulation.cipherText,
        deserialized.secretKey
      );

      expect(decapsulated).toEqual(encapsulation.sharedSecret);
    });
  });

  describe("Crypto-Agility Flow", () => {
    it("should use crypto-agility service for operations", () => {
      const suite = agilityService.getCurrentSuite();

      expect(suite.kem).toBe("ML-KEM-768");
      expect(suite.sig).toBe("ML-DSA-65");

      // Generate keys through crypto-agility service
      const kemKeyPair = agilityService.generateKEMKeyPair();
      const dsaKeyPair = agilityService.generateSigningKeyPair();

      expect(kemKeyPair.algorithm).toBe("ML-KEM-768");
      expect(dsaKeyPair.algorithm).toBe("ML-DSA-65");
    });

    it("should complete full flow through crypto-agility service", () => {
      // Generate keys
      const kemKeyPair = agilityService.generateKEMKeyPair();
      const dsaKeyPair = agilityService.generateSigningKeyPair();

      // Key exchange
      const encapsulation = agilityService.encapsulate(kemKeyPair.publicKey);
      const decapsulated = agilityService.decapsulate(
        encapsulation.cipherText,
        kemKeyPair.secretKey
      );

      expect(decapsulated).toEqual(encapsulation.sharedSecret);

      // Signing
      const message = new TextEncoder().encode("Test message");
      const signature = agilityService.sign(message, dsaKeyPair.secretKey);
      const isValid = agilityService.verify(message, signature.signature, dsaKeyPair.publicKey);

      expect(isValid).toBe(true);
    });
  });

  describe("Multi-Party Scenarios", () => {
    it("should handle three-party key exchange", async () => {
      const bobKeyPair = pqService.generateKEMKeyPair();
      const charlieKeyPair = pqService.generateKEMKeyPair();

      // Alice → Bob
      const aliceToBob = pqService.encapsulate(bobKeyPair.publicKey);
      const bobSecret = pqService.decapsulate(aliceToBob.cipherText, bobKeyPair.secretKey);

      // Bob → Charlie
      const bobToCharlie = pqService.encapsulate(charlieKeyPair.publicKey);
      const charlieSecret = pqService.decapsulate(
        bobToCharlie.cipherText,
        charlieKeyPair.secretKey
      );

      // All should work independently
      expect(bobSecret).toEqual(aliceToBob.sharedSecret);
      expect(charlieSecret).toEqual(bobToCharlie.sharedSecret);
      expect(bobSecret).not.toEqual(charlieSecret);
    });

    it("should handle group signing scenario", () => {
      const signers = Array.from({ length: 5 }, () => pqService.generateDSAKeyPair());
      const message = new TextEncoder().encode("Group message");

      // All signers sign the same message
      const signatures = signers.map((keyPair) =>
        pqService.sign(message, keyPair.secretKey)
      );

      // All signatures should be valid with their respective public keys
      signatures.forEach((signature, index) => {
        const isValid = pqService.verify(
          message,
          signature.signature,
          signers[index]?.publicKey ?? new Uint8Array(0)
        );
        expect(isValid).toBe(true);
      });

      // Signatures should be different (different keys)
      const signatureStrings = signatures.map((s) => Array.from(s.signature).join(","));
      const uniqueSignatures = new Set(signatureStrings);
      expect(uniqueSignatures.size).toBe(5);
    });
  });

  describe("Round-Trip Scenarios", () => {
    it("should complete full round-trip: generate → serialize → deserialize → use", () => {
      // Generate
      const originalKemKeyPair = pqService.generateKEMKeyPair();
      const originalDsaKeyPair = pqService.generateDSAKeyPair();

      // Serialize
      const serializedKem = serializeMLKEMKeyPair(originalKemKeyPair);
      const serializedDsa = serializeMLDSAKeyPair(originalDsaKeyPair);

      // Deserialize
      const deserializedKem = deserializeMLKEMKeyPair(serializedKem);
      const deserializedDsa = deserializeMLDSAKeyPair(serializedDsa);

      // Use deserialized keys
      const encapsulation = pqService.encapsulate(deserializedKem.publicKey);
      const decapsulated = pqService.decapsulate(
        encapsulation.cipherText,
        deserializedKem.secretKey
      );
      expect(decapsulated).toEqual(encapsulation.sharedSecret);

      const message = new TextEncoder().encode("Test");
      const signature = pqService.sign(message, deserializedDsa.secretKey);
      const isValid = pqService.verify(message, signature.signature, deserializedDsa.publicKey);
      expect(isValid).toBe(true);
    });
  });
});
