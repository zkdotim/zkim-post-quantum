/**
 * Post-Quantum Utilities Unit Tests
 * Comprehensive test suite for utility functions
 *
 * Tests cover:
 * - Key serialization/deserialization
 * - Key fingerprinting
 * - Size utilities
 * - Validation utilities
 * - Comparison utilities
 */

import { describe, it, expect } from "@jest/globals";

import {
  serializeMLKEMKeyPair,
  deserializeMLKEMKeyPair,
  serializeMLDSAKeyPair,
  deserializeMLDSAKeyPair,
  serializeMLKEMPublicKey,
  deserializeMLKEMPublicKey,
  serializeMLDSAPublicKey,
  deserializeMLDSAPublicKey,
  serializeMLKEMCiphertext,
  deserializeMLKEMCiphertext,
  serializeMLDSASignature,
  deserializeMLDSASignature,
  fingerprintMLKEMPublicKey,
  fingerprintMLDSAPublicKey,
  shortFingerprint,
  getMLKEMKeyPairSize,
  getMLDSAKeyPairSize,
  getSignatureOverhead,
  getPublicKeyOverhead,
  validateMLKEMKeyPair,
  validateMLDSAKeyPair,
  comparePublicKeys,
  compareFingerprints,
  encodeBase64,
  decodeBase64,
} from "../../src/utils/post-quantum-utils";

import {
  MLKEMKeyPair,
  MLDSAKeyPair,
  ML_KEM_768_SIZES,
  ML_DSA_65_SIZES,
  ServiceError,
} from "../../src/types";

import { getZKIMPostQuantumService } from "../../src/services/post-quantum-service";

describe("Post-Quantum Utilities", () => {
  let pqService: Awaited<ReturnType<typeof getZKIMPostQuantumService>>;

  beforeAll(async () => {
    pqService = await getZKIMPostQuantumService();
    await pqService.initialize();
  });

  describe("Base64 Encoding/Decoding", () => {
    it("should encode and decode Uint8Array", () => {
      const original = new Uint8Array([1, 2, 3, 4, 5]);
      const encoded = encodeBase64(original);
      const decoded = decodeBase64(encoded);

      expect(decoded).toEqual(original);
    });

    it("should handle empty arrays", () => {
      const empty = new Uint8Array(0);
      const encoded = encodeBase64(empty);
      const decoded = decodeBase64(encoded);

      expect(decoded).toEqual(empty);
    });

    it("should handle large arrays", () => {
      const large = new Uint8Array(1000).fill(42);
      const encoded = encodeBase64(large);
      const decoded = decodeBase64(encoded);

      expect(decoded).toEqual(large);
    });
  });

  describe("ML-KEM-768 Serialization", () => {
    it("should serialize and deserialize key pair", () => {
      const keyPair = pqService.generateKEMKeyPair();
      const serialized = serializeMLKEMKeyPair(keyPair);
      const deserialized = deserializeMLKEMKeyPair(serialized);

      expect(deserialized.publicKey).toEqual(keyPair.publicKey);
      expect(deserialized.secretKey).toEqual(keyPair.secretKey);
      expect(deserialized.algorithm).toBe(keyPair.algorithm);
      expect(deserialized.standard).toBe(keyPair.standard);
    });

    it("should serialize and deserialize public key only", () => {
      const keyPair = pqService.generateKEMKeyPair();
      const serialized = serializeMLKEMPublicKey(keyPair.publicKey);
      const deserialized = deserializeMLKEMPublicKey(serialized);

      expect(deserialized).toEqual(keyPair.publicKey);
    });

    it("should serialize and deserialize ciphertext", () => {
      const keyPair = pqService.generateKEMKeyPair();
      const encapsulation = pqService.encapsulate(keyPair.publicKey);
      const serialized = serializeMLKEMCiphertext(encapsulation.cipherText);
      const deserialized = deserializeMLKEMCiphertext(serialized);

      expect(deserialized).toEqual(encapsulation.cipherText);
    });

    it("should reject invalid key sizes during serialization", () => {
      const invalidKey = new Uint8Array(32);

      expect(() => {
        serializeMLKEMPublicKey(invalidKey);
      }).toThrow(ServiceError);
    });

    it("should reject invalid key sizes during deserialization", () => {
      const invalidBase64 = encodeBase64(new Uint8Array(32));

      expect(() => {
        deserializeMLKEMPublicKey(invalidBase64);
      }).toThrow(ServiceError);
    });
  });

  describe("ML-DSA-65 Serialization", () => {
    it("should serialize and deserialize key pair", () => {
      const keyPair = pqService.generateDSAKeyPair();
      const serialized = serializeMLDSAKeyPair(keyPair);
      const deserialized = deserializeMLDSAKeyPair(serialized);

      expect(deserialized.publicKey).toEqual(keyPair.publicKey);
      expect(deserialized.secretKey).toEqual(keyPair.secretKey);
      expect(deserialized.algorithm).toBe(keyPair.algorithm);
      expect(deserialized.standard).toBe(keyPair.standard);
    });

    it("should serialize and deserialize public key only", () => {
      const keyPair = pqService.generateDSAKeyPair();
      const serialized = serializeMLDSAPublicKey(keyPair.publicKey);
      const deserialized = deserializeMLDSAPublicKey(serialized);

      expect(deserialized).toEqual(keyPair.publicKey);
    });

    it("should serialize and deserialize signature", () => {
      const keyPair = pqService.generateDSAKeyPair();
      const message = new TextEncoder().encode("Test message");
      const signature = pqService.sign(message, keyPair.secretKey);
      const serialized = serializeMLDSASignature(signature.signature);
      const deserialized = deserializeMLDSASignature(serialized);

      expect(deserialized).toEqual(signature.signature);
    });

    it("should reject invalid key sizes during serialization", () => {
      const invalidKey = new Uint8Array(32);

      expect(() => {
        serializeMLDSAPublicKey(invalidKey);
      }).toThrow(ServiceError);
    });

    it("should reject invalid signature sizes during serialization", () => {
      const invalidSignature = new Uint8Array(64);

      expect(() => {
        serializeMLDSASignature(invalidSignature);
      }).toThrow(ServiceError);
    });
  });

  describe("Key Fingerprinting", () => {
    it("should generate fingerprint for ML-KEM public key", () => {
      const keyPair = pqService.generateKEMKeyPair();
      const fingerprint = fingerprintMLKEMPublicKey(keyPair.publicKey);

      expect(fingerprint).toBeDefined();
      expect(typeof fingerprint).toBe("string");
      expect(fingerprint.length).toBeGreaterThan(0);
    });

    it("should generate fingerprint for ML-DSA public key", () => {
      const keyPair = pqService.generateDSAKeyPair();
      const fingerprint = fingerprintMLDSAPublicKey(keyPair.publicKey);

      expect(fingerprint).toBeDefined();
      expect(typeof fingerprint).toBe("string");
      expect(fingerprint.length).toBeGreaterThan(0);
    });

    it("should generate consistent fingerprints", () => {
      const keyPair = pqService.generateKEMKeyPair();
      const fingerprint1 = fingerprintMLKEMPublicKey(keyPair.publicKey);
      const fingerprint2 = fingerprintMLKEMPublicKey(keyPair.publicKey);

      expect(fingerprint1).toBe(fingerprint2);
    });

    it("should generate different fingerprints for different keys", () => {
      const keyPair1 = pqService.generateKEMKeyPair();
      const keyPair2 = pqService.generateKEMKeyPair();
      const fingerprint1 = fingerprintMLKEMPublicKey(keyPair1.publicKey);
      const fingerprint2 = fingerprintMLKEMPublicKey(keyPair2.publicKey);

      expect(fingerprint1).not.toBe(fingerprint2);
    });

    it("should generate short fingerprint", () => {
      const keyPair = pqService.generateKEMKeyPair();
      const short = shortFingerprint(keyPair.publicKey);

      expect(short).toBeDefined();
      expect(typeof short).toBe("string");
      expect(short.length).toBe(16); // 8 bytes = 16 hex chars
    });
  });

  describe("Size Utilities", () => {
    it("should return ML-KEM key pair size", () => {
      const size = getMLKEMKeyPairSize();

      expect(size).toBe(
        ML_KEM_768_SIZES.PUBLIC_KEY + ML_KEM_768_SIZES.SECRET_KEY
      );
    });

    it("should return ML-DSA key pair size", () => {
      const size = getMLDSAKeyPairSize();

      expect(size).toBe(ML_DSA_65_SIZES.PUBLIC_KEY + ML_DSA_65_SIZES.SECRET_KEY);
    });

    it("should calculate signature overhead", () => {
      const overhead = getSignatureOverhead();

      expect(overhead.classical).toBe(64);
      expect(overhead.postQuantum).toBe(ML_DSA_65_SIZES.SIGNATURE);
      expect(overhead.increase).toBe(overhead.postQuantum - overhead.classical);
      expect(overhead.factor).toBeGreaterThan(1);
    });

    it("should calculate public key overhead", () => {
      const overhead = getPublicKeyOverhead();

      expect(overhead.kem.classical).toBe(32);
      expect(overhead.kem.postQuantum).toBe(ML_KEM_768_SIZES.PUBLIC_KEY);
      expect(overhead.kem.factor).toBeGreaterThan(1);

      expect(overhead.sig.classical).toBe(32);
      expect(overhead.sig.postQuantum).toBe(ML_DSA_65_SIZES.PUBLIC_KEY);
      expect(overhead.sig.factor).toBeGreaterThan(1);
    });
  });

  describe("Validation Utilities", () => {
    it("should validate valid ML-KEM key pair", () => {
      const keyPair = pqService.generateKEMKeyPair();
      const result = validateMLKEMKeyPair(keyPair);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should reject invalid ML-KEM key pair", () => {
      const invalidKeyPair: MLKEMKeyPair = {
        publicKey: new Uint8Array(32),
        secretKey: new Uint8Array(32),
        algorithm: "ML-KEM-768",
        standard: "FIPS-203",
      };

      const result = validateMLKEMKeyPair(invalidKeyPair);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it("should validate valid ML-DSA key pair", () => {
      const keyPair = pqService.generateDSAKeyPair();
      const result = validateMLDSAKeyPair(keyPair);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should reject invalid ML-DSA key pair", () => {
      const invalidKeyPair: MLDSAKeyPair = {
        publicKey: new Uint8Array(32),
        secretKey: new Uint8Array(32),
        algorithm: "ML-DSA-65",
        standard: "FIPS-204",
      };

      const result = validateMLDSAKeyPair(invalidKeyPair);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe("Comparison Utilities", () => {
    it("should compare equal public keys", () => {
      const keyPair = pqService.generateKEMKeyPair();
      const key1 = keyPair.publicKey;
      const key2 = new Uint8Array(keyPair.publicKey);

      expect(comparePublicKeys(key1, key2)).toBe(true);
    });

    it("should compare different public keys", () => {
      const keyPair1 = pqService.generateKEMKeyPair();
      const keyPair2 = pqService.generateKEMKeyPair();

      expect(comparePublicKeys(keyPair1.publicKey, keyPair2.publicKey)).toBe(false);
    });

    it("should compare equal fingerprints", () => {
      const keyPair = pqService.generateKEMKeyPair();
      const fingerprint = fingerprintMLKEMPublicKey(keyPair.publicKey);

      expect(compareFingerprints(fingerprint, fingerprint)).toBe(true);
    });

    it("should compare different fingerprints", () => {
      const keyPair1 = pqService.generateKEMKeyPair();
      const keyPair2 = pqService.generateKEMKeyPair();
      const fingerprint1 = fingerprintMLKEMPublicKey(keyPair1.publicKey);
      const fingerprint2 = fingerprintMLKEMPublicKey(keyPair2.publicKey);

      expect(compareFingerprints(fingerprint1, fingerprint2)).toBe(false);
    });

    it("should handle different length keys in comparison", () => {
      const key1 = new Uint8Array(10);
      const key2 = new Uint8Array(20);

      expect(comparePublicKeys(key1, key2)).toBe(false);
    });
  });
});
