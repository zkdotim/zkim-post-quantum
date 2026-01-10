/**
 * Post-Quantum Cryptography Service
 *
 * Provides NIST-standardized post-quantum cryptographic operations:
 * - ML-KEM-768 (FIPS 203) - Key Encapsulation Mechanism
 * - ML-DSA-65 (FIPS 204) - Digital Signature Algorithm
 *
 * Service Flow:
 * 1. Initialize service and verify @noble/post-quantum availability
 * 2. Generate ML-KEM-768 key pairs for key exchange
 * 3. Perform encapsulation/decapsulation for shared secret derivation
 * 4. Generate ML-DSA-65 key pairs for digital signatures
 * 5. Sign and verify messages using ML-DSA-65
 *
 * Note: This implementation uses NIST-standardized algorithms.
 * It is NOT FIPS 140-3 validated by an accredited laboratory.
 */

import { ml_dsa65 } from "@noble/post-quantum/ml-dsa.js";
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";

import { ErrorUtils } from "../utils/error-handling";
import { ServiceBase } from "../utils/singleton-base";
import { Logging } from "../utils/logger";

import {
  ServiceError,
  MLKEMKeyPair,
  MLDSAKeyPair,
  MLKEMEncapsulationResult,
  MLDSASignature,
  PostQuantumConfig,
  ML_KEM_768_SIZES,
  ML_DSA_65_SIZES,
  DEFAULT_PQ_CONFIG,
  PQErrorCode,
  isValidMLKEMPublicKey,
  isValidMLKEMSecretKey,
  isValidMLKEMCiphertext,
  isValidMLDSAPublicKey,
  isValidMLDSASecretKey,
  isValidMLDSASignature,
} from "../types";

/**
 * Post-Quantum Cryptography Service
 *
 * Singleton service providing ML-KEM-768 and ML-DSA-65 operations.
 * Uses @noble/post-quantum library for NIST-standardized algorithms.
 */
export class ZKIMPostQuantumService extends ServiceBase {
  private config: PostQuantumConfig;
  private kemKeyCache: Map<string, MLKEMKeyPair>;
  private dsaKeyCache: Map<string, MLDSAKeyPair>;

  public constructor() {
    super();
    this.config = { ...DEFAULT_PQ_CONFIG };
    this.kemKeyCache = new Map();
    this.dsaKeyCache = new Map();
  }

  /**
   * Initialize the post-quantum service
   */
  public async initialize(): Promise<void> {
    const context = ErrorUtils.createContext(
      "PostQuantumService",
      "initialize",
      { severity: "high" }
    );

    await ErrorUtils.withErrorHandling(async () => {
      // Verify @noble/post-quantum is available by testing key generation
      try {
        const testKem = ml_kem768.keygen();
        if (
          testKem.publicKey.length !== ML_KEM_768_SIZES.PUBLIC_KEY ||
          testKem.secretKey.length !== ML_KEM_768_SIZES.SECRET_KEY
        ) {
          throw new ServiceError("ML-KEM-768 key sizes do not match expected values", {
            code: PQErrorCode.INVALID_KEY_SIZE,
            details: {
              expectedPublicKey: ML_KEM_768_SIZES.PUBLIC_KEY,
              actualPublicKey: testKem.publicKey.length,
              expectedSecretKey: ML_KEM_768_SIZES.SECRET_KEY,
              actualSecretKey: testKem.secretKey.length,
            },
          });
        }

        const testDsa = ml_dsa65.keygen();
        if (
          testDsa.publicKey.length !== ML_DSA_65_SIZES.PUBLIC_KEY ||
          testDsa.secretKey.length !== ML_DSA_65_SIZES.SECRET_KEY
        ) {
          throw new ServiceError("ML-DSA-65 key sizes do not match expected values", {
            code: PQErrorCode.INVALID_KEY_SIZE,
            details: {
              expectedPublicKey: ML_DSA_65_SIZES.PUBLIC_KEY,
              actualPublicKey: testDsa.publicKey.length,
              expectedSecretKey: ML_DSA_65_SIZES.SECRET_KEY,
              actualSecretKey: testDsa.secretKey.length,
            },
          });
        }

        await Logging.info("ZKIMPostQuantumService initialized successfully", {
          mlKem768Available: true,
          mlDsa65Available: true,
          config: this.config,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw new ServiceError("Failed to initialize post-quantum algorithms", {
          code: PQErrorCode.NOT_INITIALIZED,
          details: { error: message },
        });
      }
    }, context);
  }

  /**
   * Cleanup service resources
   */
  public async cleanup(): Promise<void> {
    // Clear key caches securely
    this.kemKeyCache.clear();
    this.dsaKeyCache.clear();
    await Logging.info("ZKIMPostQuantumService cleaned up");
  }

  /**
   * Update service configuration
   */
  public setConfig(config: Partial<PostQuantumConfig>): void {
    this.config = { ...this.config, ...config };
  }

  // =============================================================================
  // ML-KEM-768 Operations (FIPS 203)
  // =============================================================================

  /**
   * Generate ML-KEM-768 key pair for key encapsulation
   *
   * @returns ML-KEM-768 key pair with 1,184-byte public key and 2,400-byte secret key
   */
  public generateKEMKeyPair(): MLKEMKeyPair {
    const context = ErrorUtils.createContext(
      "PostQuantumService",
      "generateKEMKeyPair",
      { severity: "high" }
    );

    const result = ErrorUtils.withErrorHandlingSync(() => {
      const { publicKey, secretKey } = ml_kem768.keygen();

      const keyPair: MLKEMKeyPair = {
        publicKey,
        secretKey,
        algorithm: "ML-KEM-768",
        standard: "FIPS-203",
      };

      return keyPair;
    }, context);

    if (!result) {
      throw new ServiceError("Failed to generate ML-KEM-768 key pair", {
        code: PQErrorCode.KEY_GENERATION_FAILED,
      });
    }

    return result;
  }

  /**
   * Encapsulate a shared secret using recipient's public key
   *
   * @param recipientPublicKey - Recipient's ML-KEM-768 public key (1,184 bytes)
   * @returns Ciphertext (1,088 bytes) and shared secret (32 bytes)
   */
  public encapsulate(recipientPublicKey: Uint8Array): MLKEMEncapsulationResult {
    const context = ErrorUtils.createContext(
      "PostQuantumService",
      "encapsulate",
      { severity: "high" }
    );

    const result = ErrorUtils.withErrorHandlingSync(() => {
      if (!isValidMLKEMPublicKey(recipientPublicKey)) {
        throw new ServiceError("Invalid ML-KEM-768 public key size", {
          code: PQErrorCode.INVALID_KEY_SIZE,
          details: {
            expected: ML_KEM_768_SIZES.PUBLIC_KEY,
            actual: recipientPublicKey.length,
          },
        });
      }

      const { cipherText, sharedSecret } = ml_kem768.encapsulate(recipientPublicKey);

      return { cipherText, sharedSecret };
    }, context);

    if (!result) {
      throw new ServiceError("Failed to encapsulate shared secret", {
        code: PQErrorCode.ENCAPSULATION_FAILED,
      });
    }

    return result;
  }

  /**
   * Decapsulate a shared secret using own secret key
   *
   * @param cipherText - Ciphertext from sender (1,088 bytes)
   * @param secretKey - Own ML-KEM-768 secret key (2,400 bytes)
   * @returns Shared secret (32 bytes)
   */
  public decapsulate(cipherText: Uint8Array, secretKey: Uint8Array): Uint8Array {
    const context = ErrorUtils.createContext(
      "PostQuantumService",
      "decapsulate",
      { severity: "high" }
    );

    const result = ErrorUtils.withErrorHandlingSync(() => {
      if (!isValidMLKEMCiphertext(cipherText)) {
        throw new ServiceError("Invalid ML-KEM-768 ciphertext size", {
          code: PQErrorCode.INVALID_CIPHERTEXT_SIZE,
          details: {
            expected: ML_KEM_768_SIZES.CIPHERTEXT,
            actual: cipherText.length,
          },
        });
      }

      if (!isValidMLKEMSecretKey(secretKey)) {
        throw new ServiceError("Invalid ML-KEM-768 secret key size", {
          code: PQErrorCode.INVALID_KEY_SIZE,
          details: {
            expected: ML_KEM_768_SIZES.SECRET_KEY,
            actual: secretKey.length,
          },
        });
      }

      const sharedSecret = ml_kem768.decapsulate(cipherText, secretKey);
      return sharedSecret;
    }, context);

    if (!result) {
      throw new ServiceError("Failed to decapsulate shared secret", {
        code: PQErrorCode.DECAPSULATION_FAILED,
      });
    }

    return result;
  }

  // =============================================================================
  // ML-DSA-65 Operations (FIPS 204)
  // =============================================================================

  /**
   * Generate ML-DSA-65 key pair for digital signatures
   *
   * @returns ML-DSA-65 key pair with 1,952-byte public key and 4,032-byte secret key
   */
  public generateDSAKeyPair(): MLDSAKeyPair {
    const context = ErrorUtils.createContext(
      "PostQuantumService",
      "generateDSAKeyPair",
      { severity: "high" }
    );

    const result = ErrorUtils.withErrorHandlingSync(() => {
      const { publicKey, secretKey } = ml_dsa65.keygen();

      const keyPair: MLDSAKeyPair = {
        publicKey,
        secretKey,
        algorithm: "ML-DSA-65",
        standard: "FIPS-204",
      };

      return keyPair;
    }, context);

    if (!result) {
      throw new ServiceError("Failed to generate ML-DSA-65 key pair", {
        code: PQErrorCode.KEY_GENERATION_FAILED,
      });
    }

    return result;
  }

  /**
   * Sign a message using ML-DSA-65
   *
   * @param message - Message to sign
   * @param secretKey - ML-DSA-65 secret key (4,032 bytes)
   * @returns Digital signature (3,309 bytes)
   */
  public sign(message: Uint8Array, secretKey: Uint8Array): MLDSASignature {
    const context = ErrorUtils.createContext(
      "PostQuantumService",
      "sign",
      { severity: "high" }
    );

    const result = ErrorUtils.withErrorHandlingSync(() => {
      if (!isValidMLDSASecretKey(secretKey)) {
        throw new ServiceError("Invalid ML-DSA-65 secret key size", {
          code: PQErrorCode.INVALID_KEY_SIZE,
          details: {
            expected: ML_DSA_65_SIZES.SECRET_KEY,
            actual: secretKey.length,
          },
        });
      }

      // ML-DSA-65 signature (FIPS 204)
      // Parameter order: sign(message, secretKey) per @noble/post-quantum API
      const signature = ml_dsa65.sign(message, secretKey);

      if (signature.length !== ML_DSA_65_SIZES.SIGNATURE) {
        throw new ServiceError("Generated signature has unexpected size", {
          code: PQErrorCode.INVALID_SIGNATURE_SIZE,
          details: {
            expected: ML_DSA_65_SIZES.SIGNATURE,
            actual: signature.length,
          },
        });
      }

      return {
        signature,
        algorithm: "ML-DSA-65" as const,
      };
    }, context);

    if (!result) {
      throw new ServiceError("Failed to sign message", {
        code: PQErrorCode.SIGNATURE_FAILED,
      });
    }

    return result;
  }

  /**
   * Verify a signature using ML-DSA-65
   *
   * @param message - Original message
   * @param signature - Signature to verify (3,309 bytes)
   * @param publicKey - Signer's ML-DSA-65 public key (1,952 bytes)
   * @returns True if signature is valid
   */
  public verify(
    message: Uint8Array,
    signature: Uint8Array,
    publicKey: Uint8Array
  ): boolean {
    const context = ErrorUtils.createContext(
      "PostQuantumService",
      "verify",
      { severity: "medium" }
    );

    const result = ErrorUtils.withErrorHandlingSync(() => {
      if (!isValidMLDSASignature(signature)) {
        Logging.warn("Invalid ML-DSA-65 signature size", {
          expected: ML_DSA_65_SIZES.SIGNATURE,
          actual: signature.length,
        });
        return false;
      }

      if (!isValidMLDSAPublicKey(publicKey)) {
        Logging.warn("Invalid ML-DSA-65 public key size", {
          expected: ML_DSA_65_SIZES.PUBLIC_KEY,
          actual: publicKey.length,
        });
        return false;
      }

      return ml_dsa65.verify(signature, message, publicKey);
    }, context);

    return result ?? false;
  }

  // =============================================================================
  // Key Caching (Performance Optimization)
  // =============================================================================

  /**
   * Get or generate a cached ML-KEM key pair
   *
   * @param keyId - Unique identifier for the key pair
   * @returns ML-KEM-768 key pair
   */
  public getOrGenerateKEMKeyPair(keyId: string): MLKEMKeyPair {
    if (!this.config.enableKeyCache) {
      return this.generateKEMKeyPair();
    }

    const cached = this.kemKeyCache.get(keyId);
    if (cached) {
      return cached;
    }

    const keyPair = this.generateKEMKeyPair();

    // Evict oldest if cache is full
    if (this.kemKeyCache.size >= this.config.maxCachedKeys) {
      const firstKey = this.kemKeyCache.keys().next().value;
      if (firstKey) {
        this.kemKeyCache.delete(firstKey);
      }
    }

    this.kemKeyCache.set(keyId, keyPair);
    return keyPair;
  }

  /**
   * Get or generate a cached ML-DSA key pair
   *
   * @param keyId - Unique identifier for the key pair
   * @returns ML-DSA-65 key pair
   */
  public getOrGenerateDSAKeyPair(keyId: string): MLDSAKeyPair {
    if (!this.config.enableKeyCache) {
      return this.generateDSAKeyPair();
    }

    const cached = this.dsaKeyCache.get(keyId);
    if (cached) {
      return cached;
    }

    const keyPair = this.generateDSAKeyPair();

    // Evict oldest if cache is full
    if (this.dsaKeyCache.size >= this.config.maxCachedKeys) {
      const firstKey = this.dsaKeyCache.keys().next().value;
      if (firstKey) {
        this.dsaKeyCache.delete(firstKey);
      }
    }

    this.dsaKeyCache.set(keyId, keyPair);
    return keyPair;
  }

  /**
   * Clear all cached keys
   */
  public clearKeyCache(): void {
    this.kemKeyCache.clear();
    this.dsaKeyCache.clear();
    Logging.info("Post-quantum key caches cleared");
  }

  // =============================================================================
  // Utility Methods
  // =============================================================================

  /**
   * Get algorithm information
   */
  public getAlgorithmInfo(): {
    kem: { name: string; standard: string; sizes: typeof ML_KEM_768_SIZES };
    dsa: { name: string; standard: string; sizes: typeof ML_DSA_65_SIZES };
  } {
    return {
      kem: {
        name: "ML-KEM-768",
        standard: "FIPS-203",
        sizes: ML_KEM_768_SIZES,
      },
      dsa: {
        name: "ML-DSA-65",
        standard: "FIPS-204",
        sizes: ML_DSA_65_SIZES,
      },
    };
  }

  /**
   * Check if service is ready
   */
  public isReady(): boolean {
    return this.initialized;
  }
}

// Legacy alias for backward compatibility
export const PostQuantumService = ZKIMPostQuantumService;

// Export singleton instance getter
export function getZKIMPostQuantumService(): Promise<ZKIMPostQuantumService> {
  return ZKIMPostQuantumService.getServiceInstance<ZKIMPostQuantumService>();
}

// Legacy alias for backward compatibility
export const getPostQuantumService = getZKIMPostQuantumService;
