/**
 * Post-Quantum Service Unit Tests
 * Comprehensive test suite for ML-KEM-768 and ML-DSA-65 operations
 *
 * Tests cover:
 * - Key generation (KEM and DSA)
 * - Key encapsulation/decapsulation
 * - Message signing and verification
 * - Error handling and validation
 * - Key caching
 * - Service lifecycle
 */

import { describe, it, expect, afterEach, beforeAll } from "@jest/globals";

import { getZKIMPostQuantumService } from "../../src/services/post-quantum-service";
import { ServiceError } from "../../src/types";
import { ML_KEM_768_SIZES, ML_DSA_65_SIZES } from "../../src/types";

describe("ZKIMPostQuantumService", () => {
  let pqService: Awaited<ReturnType<typeof getZKIMPostQuantumService>>;

  beforeAll(async () => {
    pqService = await getZKIMPostQuantumService();
    await pqService.initialize();
  });

  afterEach(async () => {
    // Clear caches between tests
    if (pqService) {
      // Access private caches via type assertion for testing
      const service = pqService as unknown as {
        kemKeyCache: Map<string, unknown>;
        dsaKeyCache: Map<string, unknown>;
      };
      service.kemKeyCache.clear();
      service.dsaKeyCache.clear();
    }
  });

  describe("Service Initialization", () => {
    it("should initialize successfully", async () => {
      const service = await getZKIMPostQuantumService();
      await service.initialize();
      expect(service).toBeDefined();
    });

    it("should verify @noble/post-quantum library availability", async () => {
      const service = await getZKIMPostQuantumService();
      await expect(service.initialize()).resolves.not.toThrow();
    });
  });

  describe("ML-KEM-768 Key Generation", () => {
    it("should generate valid ML-KEM-768 key pair", async () => {
      const keyPair = pqService.generateKEMKeyPair();

      expect(keyPair).toBeDefined();
      expect(keyPair.publicKey).toBeInstanceOf(Uint8Array);
      expect(keyPair.secretKey).toBeInstanceOf(Uint8Array);
      expect(keyPair.publicKey.length).toBe(ML_KEM_768_SIZES.PUBLIC_KEY);
      expect(keyPair.secretKey.length).toBe(ML_KEM_768_SIZES.SECRET_KEY);
      expect(keyPair.algorithm).toBe("ML-KEM-768");
      expect(keyPair.standard).toBe("FIPS-203");
    });

    it("should generate unique key pairs", async () => {
      const keyPair1 = pqService.generateKEMKeyPair();
      const keyPair2 = pqService.generateKEMKeyPair();

      expect(keyPair1.publicKey).not.toEqual(keyPair2.publicKey);
      expect(keyPair1.secretKey).not.toEqual(keyPair2.secretKey);
    });

    it("should generate multiple key pairs correctly", async () => {
      const keyPairs = Array.from({ length: 10 }, () => pqService.generateKEMKeyPair());

      // All should be valid
      keyPairs.forEach((keyPair) => {
        expect(keyPair.publicKey.length).toBe(ML_KEM_768_SIZES.PUBLIC_KEY);
        expect(keyPair.secretKey.length).toBe(ML_KEM_768_SIZES.SECRET_KEY);
      });

      // All should be unique
      const publicKeys = keyPairs.map((kp) => Array.from(kp.publicKey).join(","));
      const uniqueKeys = new Set(publicKeys);
      expect(uniqueKeys.size).toBe(10);
    });
  });

  describe("ML-KEM-768 Encapsulation/Decapsulation", () => {
    it("should encapsulate and decapsulate shared secret", async () => {
      const recipientKeyPair = pqService.generateKEMKeyPair();
      const result = pqService.encapsulate(recipientKeyPair.publicKey);

      expect(result).toBeDefined();
      expect(result.cipherText).toBeInstanceOf(Uint8Array);
      expect(result.sharedSecret).toBeInstanceOf(Uint8Array);
      expect(result.cipherText.length).toBe(ML_KEM_768_SIZES.CIPHERTEXT);
      expect(result.sharedSecret.length).toBe(ML_KEM_768_SIZES.SHARED_SECRET);
    });

    it("should decapsulate to same shared secret", async () => {
      const recipientKeyPair = pqService.generateKEMKeyPair();
      const encapsulation = pqService.encapsulate(recipientKeyPair.publicKey);
      const decapsulated = pqService.decapsulate(
        encapsulation.cipherText,
        recipientKeyPair.secretKey
      );

      expect(decapsulated).toBeInstanceOf(Uint8Array);
      expect(decapsulated.length).toBe(ML_KEM_768_SIZES.SHARED_SECRET);
      expect(decapsulated).toEqual(encapsulation.sharedSecret);
    });

    it("should fail decapsulation with wrong secret key", async () => {
      const recipientKeyPair = pqService.generateKEMKeyPair();
      const wrongKeyPair = pqService.generateKEMKeyPair();
      const encapsulation = pqService.encapsulate(recipientKeyPair.publicKey);

      // Decapsulation with wrong key should produce different shared secret
      const wrongDecapsulated = pqService.decapsulate(
        encapsulation.cipherText,
        wrongKeyPair.secretKey
      );

      expect(wrongDecapsulated).not.toEqual(encapsulation.sharedSecret);
    });

    it("should fail encapsulation with invalid public key size", () => {
      const invalidKey = new Uint8Array(32); // Wrong size

      expect(() => {
        pqService.encapsulate(invalidKey);
      }).toThrow(ServiceError);
    });

    it("should fail decapsulation with invalid ciphertext size", () => {
      const keyPair = pqService.generateKEMKeyPair();
      const invalidCiphertext = new Uint8Array(32); // Wrong size

      expect(() => {
        pqService.decapsulate(invalidCiphertext, keyPair.secretKey);
      }).toThrow(ServiceError);
    });

    it("should fail decapsulation with invalid secret key size", () => {
      const keyPair = pqService.generateKEMKeyPair();
      const encapsulation = pqService.encapsulate(keyPair.publicKey);
      const invalidSecretKey = new Uint8Array(32); // Wrong size

      expect(() => {
        pqService.decapsulate(encapsulation.cipherText, invalidSecretKey);
      }).toThrow(ServiceError);
    });
  });

  describe("ML-DSA-65 Key Generation", () => {
    it("should generate valid ML-DSA-65 key pair", () => {
      const keyPair = pqService.generateDSAKeyPair();

      expect(keyPair).toBeDefined();
      expect(keyPair.publicKey).toBeInstanceOf(Uint8Array);
      expect(keyPair.secretKey).toBeInstanceOf(Uint8Array);
      expect(keyPair.publicKey.length).toBe(ML_DSA_65_SIZES.PUBLIC_KEY);
      expect(keyPair.secretKey.length).toBe(ML_DSA_65_SIZES.SECRET_KEY);
      expect(keyPair.algorithm).toBe("ML-DSA-65");
      expect(keyPair.standard).toBe("FIPS-204");
    });

    it("should generate unique key pairs", () => {
      const keyPair1 = pqService.generateDSAKeyPair();
      const keyPair2 = pqService.generateDSAKeyPair();

      expect(keyPair1.publicKey).not.toEqual(keyPair2.publicKey);
      expect(keyPair1.secretKey).not.toEqual(keyPair2.secretKey);
    });
  });

  describe("ML-DSA-65 Signing and Verification", () => {
    it("should sign and verify message", () => {
      const keyPair = pqService.generateDSAKeyPair();
      const message = new TextEncoder().encode("Test message for ML-DSA-65");

      // Verify keyPair structure
      expect(keyPair.secretKey).toBeInstanceOf(Uint8Array);
      expect(keyPair.secretKey.length).toBe(ML_DSA_65_SIZES.SECRET_KEY);
      expect(keyPair.publicKey).toBeInstanceOf(Uint8Array);
      expect(keyPair.publicKey.length).toBe(ML_DSA_65_SIZES.PUBLIC_KEY);

      const signature = pqService.sign(message, keyPair.secretKey);

      expect(signature).toBeDefined();
      expect(signature.signature).toBeInstanceOf(Uint8Array);
      expect(signature.signature.length).toBe(ML_DSA_65_SIZES.SIGNATURE);
      expect(signature.algorithm).toBe("ML-DSA-65");

      const isValid = pqService.verify(message, signature.signature, keyPair.publicKey);

      expect(isValid).toBe(true);
    });

    it("should reject invalid signature", () => {
      const keyPair = pqService.generateDSAKeyPair();
      const message = new TextEncoder().encode("Test message");
      const wrongMessage = new TextEncoder().encode("Wrong message");

      const signature = pqService.sign(message, keyPair.secretKey);
      const isValid = pqService.verify(wrongMessage, signature.signature, keyPair.publicKey);

      expect(isValid).toBe(false);
    });

    it("should reject signature with wrong public key", () => {
      const keyPair1 = pqService.generateDSAKeyPair();
      const keyPair2 = pqService.generateDSAKeyPair();
      const message = new TextEncoder().encode("Test message");

      const signature = pqService.sign(message, keyPair1.secretKey);
      const isValid = pqService.verify(message, signature.signature, keyPair2.publicKey);

      expect(isValid).toBe(false);
    });

    it("should fail signing with invalid secret key size", () => {
      const invalidKey = new Uint8Array(32); // Wrong size
      const message = new TextEncoder().encode("Test message");

      expect(() => {
        pqService.sign(message, invalidKey);
      }).toThrow(ServiceError);
    });

    it("should fail verification with invalid signature size", () => {
      const keyPair = pqService.generateDSAKeyPair();
      const message = new TextEncoder().encode("Test message");
      const invalidSignature = new Uint8Array(64); // Wrong size (should be ML-DSA-65: 3,309 bytes)

      const isValid = pqService.verify(message, invalidSignature, keyPair.publicKey);

      expect(isValid).toBe(false);
    });

    it("should fail verification with invalid public key size", () => {
      const keyPair = pqService.generateDSAKeyPair();
      const message = new TextEncoder().encode("Test message");
      const signature = pqService.sign(message, keyPair.secretKey);
      const invalidPublicKey = new Uint8Array(32); // Wrong size

      const isValid = pqService.verify(message, signature.signature, invalidPublicKey);

      expect(isValid).toBe(false);
    });
  });

  describe("Key Caching", () => {
    it("should cache KEM keys when enabled", () => {
      const service = pqService as unknown as {
        config: { enableKeyCache: boolean };
        kemKeyCache: Map<string, unknown>;
      };

      // Enable caching
      service.config.enableKeyCache = true;

      const keyId = "test-kem-key";
      const keyPair1 = pqService.getOrGenerateKEMKeyPair(keyId);
      const keyPair2 = pqService.getOrGenerateKEMKeyPair(keyId);

      // Should return same key pair from cache
      expect(keyPair1).toBe(keyPair2);
      expect(service.kemKeyCache).toBeDefined();
    });

    it("should cache DSA keys when enabled", () => {
      const service = pqService as unknown as {
        config: { enableKeyCache: boolean };
        dsaKeyCache: Map<string, unknown>;
      };

      // Enable caching
      service.config.enableKeyCache = true;

      const keyId = "test-dsa-key";
      const keyPair1 = pqService.getOrGenerateDSAKeyPair(keyId);
      const keyPair2 = pqService.getOrGenerateDSAKeyPair(keyId);

      // Should return same key pair from cache
      expect(keyPair1).toBe(keyPair2);
      expect(service.dsaKeyCache).toBeDefined();
    });

    it("should clear key cache", () => {
      const service = pqService as unknown as {
        config: { enableKeyCache: boolean };
        kemKeyCache: Map<string, unknown>;
        dsaKeyCache: Map<string, unknown>;
      };

      service.config.enableKeyCache = true;

      pqService.getOrGenerateKEMKeyPair("test-1");
      pqService.getOrGenerateDSAKeyPair("test-2");

      expect(service.kemKeyCache.size).toBeGreaterThan(0);
      expect(service.dsaKeyCache.size).toBeGreaterThan(0);

      pqService.clearKeyCache();

      expect(service.kemKeyCache.size).toBe(0);
      expect(service.dsaKeyCache.size).toBe(0);
    });
  });

  describe("Error Handling", () => {
    it("should throw ServiceError for invalid operations", () => {
      const invalidKey = new Uint8Array(32);

      expect(() => {
        pqService.encapsulate(invalidKey);
      }).toThrow(ServiceError);
    });

    it("should include proper error codes", () => {
      const invalidKey = new Uint8Array(32);

      try {
        pqService.encapsulate(invalidKey);
        expect.fail("Should have thrown");
      } catch (error) {
        expect(error).toBeInstanceOf(ServiceError);
        if (error instanceof ServiceError) {
          // Error code may be in error.code or error.details?.code
          expect(error.code || (error.details?.code as string | undefined)).toBeDefined();
        }
      }
    });
  });

  describe("Round-Trip Tests", () => {
    it("should complete full KEM round-trip", async () => {
      const bobKeyPair = pqService.generateKEMKeyPair();

      // Alice encapsulates to Bob
      const aliceToBob = pqService.encapsulate(bobKeyPair.publicKey);

      // Bob decapsulates
      const bobSharedSecret = pqService.decapsulate(
        aliceToBob.cipherText,
        bobKeyPair.secretKey
      );

      expect(bobSharedSecret).toEqual(aliceToBob.sharedSecret);
    });

    it("should complete full DSA round-trip", () => {
      const keyPair = pqService.generateDSAKeyPair();
      const messages = [
        new TextEncoder().encode("Short message"),
        new TextEncoder().encode("Medium length message for testing"),
        new TextEncoder().encode("A".repeat(1000)), // Long message
      ];

      messages.forEach((message) => {
        const signature = pqService.sign(message, keyPair.secretKey);
        const isValid = pqService.verify(message, signature.signature, keyPair.publicKey);

        expect(isValid).toBe(true);
      });
    });
  });

  describe("Performance Characteristics", () => {
    it("should generate KEM keys quickly", () => {
      const start = performance.now();
      const keyPair = pqService.generateKEMKeyPair();
      const duration = performance.now() - start;

      expect(keyPair).toBeDefined();
      expect(duration).toBeLessThan(100); // Should be < 100ms
    });

    it("should encapsulate/decapsulate quickly", () => {
      const keyPair = pqService.generateKEMKeyPair();

      const start = performance.now();
      const encapsulation = pqService.encapsulate(keyPair.publicKey);
      const decapsulated = pqService.decapsulate(
        encapsulation.cipherText,
        keyPair.secretKey
      );
      const duration = performance.now() - start;

      expect(decapsulated).toEqual(encapsulation.sharedSecret);
      expect(duration).toBeLessThan(50); // Should be < 50ms
    });

    it("should sign and verify quickly", () => {
      const keyPair = pqService.generateDSAKeyPair();
      const message = new TextEncoder().encode("Test message");

      const start = performance.now();
      const signature = pqService.sign(message, keyPair.secretKey);
      const isValid = pqService.verify(message, signature.signature, keyPair.publicKey);
      const duration = performance.now() - start;

      expect(isValid).toBe(true);
      expect(duration).toBeLessThan(100); // Should be < 100ms
    });
  });

  describe("Service Configuration", () => {
    it("should update configuration", () => {
      const originalConfig = (pqService as unknown as { config: { maxCachedKeys: number } })
        .config;
      const originalMaxKeys = originalConfig.maxCachedKeys;

      pqService.setConfig({ maxCachedKeys: 20 });

      const newConfig = (pqService as unknown as { config: { maxCachedKeys: number } }).config;
      expect(newConfig.maxCachedKeys).toBe(20);

      // Restore original
      pqService.setConfig({ maxCachedKeys: originalMaxKeys });
    });
  });

  describe("Algorithm Information", () => {
    it("should return algorithm information", () => {
      const info = pqService.getAlgorithmInfo();

      expect(info.kem.name).toBe("ML-KEM-768");
      expect(info.kem.standard).toBe("FIPS-203");
      expect(info.kem.sizes).toEqual(ML_KEM_768_SIZES);

      expect(info.dsa.name).toBe("ML-DSA-65");
      expect(info.dsa.standard).toBe("FIPS-204");
      expect(info.dsa.sizes).toEqual(ML_DSA_65_SIZES);
    });
  });

  describe("Service Lifecycle", () => {
    it("should cleanup successfully", async () => {
      const service = await getZKIMPostQuantumService();
      await service.initialize();

      await expect(service.cleanup()).resolves.not.toThrow();
    });

    it("should check if service is ready", () => {
      expect(pqService.isReady()).toBe(true);
    });
  });
});
