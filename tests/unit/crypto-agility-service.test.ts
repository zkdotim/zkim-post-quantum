/**
 * Crypto-Agility Service Unit Tests
 * Comprehensive test suite for algorithm suite abstraction
 *
 * Tests cover:
 * - Algorithm suite management
 * - Algorithm detection
 * - Version management
 * - Service lifecycle
 * - Error handling
 */

import { describe, it, expect, beforeAll, afterEach } from "@jest/globals";

import { getZKIMCryptoAgilityService } from "../../src/services/crypto-agility-service";
import { ServiceError } from "../../src/types";
import {
  ZKIMAlgorithmSuiteVersion,
  DEFAULT_ALGORITHM_SUITE,
} from "../../src/types";

describe("ZKIMCryptoAgilityService", () => {
  let agilityService: Awaited<ReturnType<typeof getZKIMCryptoAgilityService>>;

  beforeAll(async () => {
    agilityService = await getZKIMCryptoAgilityService();
    await agilityService.initialize();
  });

  afterEach(async () => {
    // Reset to default suite after each test
    agilityService.setSuite(DEFAULT_ALGORITHM_SUITE);
  });

  describe("Service Initialization", () => {
    it("should initialize successfully", async () => {
      const service = await getZKIMCryptoAgilityService();
      await service.initialize();
      expect(service).toBeDefined();
      expect(service.isReady()).toBe(true);
    });
  });

  describe("Algorithm Suite Management", () => {
    it("should return current algorithm suite", () => {
      const suite = agilityService.getCurrentSuite();

      expect(suite).toBeDefined();
      expect(suite.version).toBe(ZKIMAlgorithmSuiteVersion.V1_POST_QUANTUM);
      expect(suite.kem).toBe("ML-KEM-768");
      expect(suite.sig).toBe("ML-DSA-65");
      expect(suite.aead).toBe("XChaCha20-Poly1305");
      expect(suite.hash).toBe("BLAKE3");
      expect(suite.kdf).toBe("HKDF-BLAKE3");
    });

    it("should set algorithm suite", () => {
      const newSuite = { ...DEFAULT_ALGORITHM_SUITE };
      agilityService.setSuite(newSuite);

      const currentSuite = agilityService.getCurrentSuite();
      expect(currentSuite).toEqual(newSuite);
    });

    it("should reject invalid algorithm suite", () => {
      const invalidSuite = {
        ...DEFAULT_ALGORITHM_SUITE,
        kem: "INVALID-KEM" as "ML-KEM-768",
      };

      expect(() => {
        agilityService.setSuite(invalidSuite);
      }).toThrow(ServiceError);
    });

    it("should reject unsupported version", () => {
      const invalidSuite = {
        ...DEFAULT_ALGORITHM_SUITE,
        version: 999 as ZKIMAlgorithmSuiteVersion,
      };

      expect(() => {
        agilityService.setSuite(invalidSuite);
      }).toThrow(ServiceError);
    });
  });

  describe("Key Exchange Operations", () => {
    it("should generate KEM key pair", () => {
      const keyPair = agilityService.generateKEMKeyPair();

      expect(keyPair).toBeDefined();
      expect(keyPair.publicKey).toBeInstanceOf(Uint8Array);
      expect(keyPair.secretKey).toBeInstanceOf(Uint8Array);
      expect(keyPair.algorithm).toBe("ML-KEM-768");
    });

    it("should encapsulate shared secret", () => {
      const recipientKeyPair = agilityService.generateKEMKeyPair();
      const result = agilityService.encapsulate(recipientKeyPair.publicKey);

      expect(result).toBeDefined();
      expect(result.cipherText).toBeInstanceOf(Uint8Array);
      expect(result.sharedSecret).toBeInstanceOf(Uint8Array);
    });

    it("should decapsulate shared secret", () => {
      const recipientKeyPair = agilityService.generateKEMKeyPair();
      const encapsulation = agilityService.encapsulate(recipientKeyPair.publicKey);
      const decapsulated = agilityService.decapsulate(
        encapsulation.cipherText,
        recipientKeyPair.secretKey
      );

      expect(decapsulated).toEqual(encapsulation.sharedSecret);
    });
  });

  describe("Digital Signature Operations", () => {
    it("should generate signing key pair", () => {
      const keyPair = agilityService.generateSigningKeyPair();

      expect(keyPair).toBeDefined();
      expect(keyPair.publicKey).toBeInstanceOf(Uint8Array);
      expect(keyPair.secretKey).toBeInstanceOf(Uint8Array);
      expect(keyPair.algorithm).toBe("ML-DSA-65");
    });

    it("should sign and verify message", () => {
      const keyPair = agilityService.generateSigningKeyPair();
      const message = new TextEncoder().encode("Test message");

      const signature = agilityService.sign(message, keyPair.secretKey);
      expect(signature).toBeDefined();
      expect(signature.signature).toBeInstanceOf(Uint8Array);
      expect(signature.algorithm).toBe("ML-DSA-65");

      const isValid = agilityService.verify(message, signature.signature, keyPair.publicKey);
      expect(isValid).toBe(true);
    });

    it("should reject invalid signature", () => {
      const keyPair = agilityService.generateSigningKeyPair();
      const message = new TextEncoder().encode("Test message");
      const wrongMessage = new TextEncoder().encode("Wrong message");

      const signature = agilityService.sign(message, keyPair.secretKey);
      const isValid = agilityService.verify(
        wrongMessage,
        signature.signature,
        keyPair.publicKey
      );

      expect(isValid).toBe(false);
    });
  });

  describe("Algorithm Detection", () => {
    it("should detect suite from magic bytes", () => {
      const magic = new TextEncoder().encode("ZKIM");
      const version = agilityService.detectSuiteFromMagic(magic);

      expect(version).toBe(ZKIMAlgorithmSuiteVersion.V1_POST_QUANTUM);
    });

    it("should reject unknown magic bytes", () => {
      const invalidMagic = new TextEncoder().encode("INVALID");

      expect(() => {
        agilityService.detectSuiteFromMagic(invalidMagic);
      }).toThrow(ServiceError);
    });

    it("should check if version is supported", () => {
      expect(
        agilityService.isVersionSupported(ZKIMAlgorithmSuiteVersion.V1_POST_QUANTUM)
      ).toBe(true);
      expect(agilityService.isVersionSupported(999 as ZKIMAlgorithmSuiteVersion)).toBe(false);
    });

    it("should get magic bytes for current suite", () => {
      const magic = agilityService.getMagicBytes();

      expect(magic).toBeInstanceOf(Uint8Array);
      expect(new TextDecoder().decode(magic)).toBe("ZKIM");
    });

    it("should get version number", () => {
      const version = agilityService.getVersionNumber();

      expect(version).toBe(ZKIMAlgorithmSuiteVersion.V1_POST_QUANTUM);
    });
  });

  describe("Supported Algorithms", () => {
    it("should return supported algorithms", () => {
      const supported = agilityService.getSupportedAlgorithms();

      expect(supported.kem).toEqual(["ML-KEM-768"]);
      expect(supported.sig).toEqual(["ML-DSA-65"]);
      expect(supported.aead).toEqual(["XChaCha20-Poly1305"]);
      expect(supported.hash).toEqual(["BLAKE3"]);
    });

    it("should return algorithm info for current suite", () => {
      const info = agilityService.getAlgorithmInfo();

      expect(info.kem.name).toBe("ML-KEM-768");
      expect(info.kem.standard).toBe("FIPS-203");
      expect(info.sig.name).toBe("ML-DSA-65");
      expect(info.sig.standard).toBe("FIPS-204");
      expect(info.aead.name).toBe("XChaCha20-Poly1305");
      expect(info.hash.name).toBe("BLAKE3");
    });
  });

  describe("Service Configuration", () => {
    it("should update configuration", () => {
      const service = agilityService as unknown as {
        config: { enableAuditLogging: boolean };
      };
      const originalValue = service.config.enableAuditLogging;

      agilityService.setConfig({ enableAuditLogging: !originalValue });

      expect(service.config.enableAuditLogging).toBe(!originalValue);

      // Restore original
      agilityService.setConfig({ enableAuditLogging: originalValue });
    });
  });

  describe("Service Lifecycle", () => {
    it("should cleanup successfully", async () => {
      const service = await getZKIMCryptoAgilityService();
      await service.initialize();

      await expect(service.cleanup()).resolves.not.toThrow();
    });

    it("should check if service is ready", async () => {
      // Ensure service is initialized
      await agilityService.initialize();
      expect(agilityService.isReady()).toBe(true);
    });
  });
});
