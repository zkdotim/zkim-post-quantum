/**
 * Crypto-Agility Service
 *
 * Provides cryptographic algorithm abstraction for seamless transitions
 * between algorithm suites. Enables future-proofing against cryptographic
 * advances and vulnerabilities.
 *
 * Service Flow:
 * 1. Initialize with default algorithm suite (post-quantum only)
 * 2. Provide unified interface for all cryptographic operations
 * 3. Enable algorithm suite detection and validation
 * 4. Support graceful degradation and error handling
 *
 * Note: This implementation uses NIST-standardized algorithms.
 * It is NOT FIPS 140-3 validated by an accredited laboratory.
 */

import { ErrorUtils } from "../utils/error-handling";
import { ServiceBase } from "../utils/singleton-base";
import { Logging } from "../utils/logger";

import {
  ServiceError,
  AlgorithmSuite,
  MLKEMKeyPair,
  MLDSAKeyPair,
  MLKEMEncapsulationResult,
  MLDSASignature,
  ZKIMAlgorithmSuiteVersion,
  DEFAULT_ALGORITHM_SUITE,
  PQErrorCode,
} from "../types";

import { ZKIMPostQuantumService, getZKIMPostQuantumService } from "./post-quantum-service";

/**
 * Supported key exchange algorithms
 */
export type KEMAlgorithm = "ML-KEM-768";

/**
 * Supported signature algorithms
 */
export type SignatureAlgorithm = "ML-DSA-65";

/**
 * Supported AEAD algorithms
 */
export type AEADAlgorithm = "XChaCha20-Poly1305";

/**
 * Supported hash algorithms
 */
export type HashAlgorithm = "BLAKE3";

/**
 * Crypto-agility configuration
 */
export interface CryptoAgilityConfig {
  /** Default algorithm suite */
  defaultSuite: AlgorithmSuite;
  /** Enable automatic algorithm detection */
  enableAutoDetection: boolean;
  /** Log algorithm usage for auditing */
  enableAuditLogging: boolean;
}

/**
 * Default crypto-agility configuration
 */
const DEFAULT_CONFIG: CryptoAgilityConfig = {
  defaultSuite: DEFAULT_ALGORITHM_SUITE,
  enableAutoDetection: true,
  enableAuditLogging: true,
};

/**
 * Crypto-Agility Service
 *
 * Provides a unified interface for cryptographic operations that can
 * seamlessly transition between algorithm suites.
 */
export class ZKIMCryptoAgilityService extends ServiceBase {
  private config: CryptoAgilityConfig;
  private pqService: ZKIMPostQuantumService | null = null;
  private currentSuite: AlgorithmSuite;

  public constructor() {
    super();
    this.config = { ...DEFAULT_CONFIG };
    this.currentSuite = this.config.defaultSuite;
  }

  /**
   * Initialize the crypto-agility service
   */
  public async initialize(): Promise<void> {
    const context = ErrorUtils.createContext(
      "CryptoAgilityService",
      "initialize",
      { severity: "high" }
    );

    await ErrorUtils.withErrorHandling(async () => {
      // Initialize post-quantum service
      this.pqService = await getZKIMPostQuantumService();

      if (this.config.enableAuditLogging) {
        await Logging.info("ZKIMCryptoAgilityService initialized", {
          suite: this.currentSuite,
          kemAlgorithm: this.currentSuite.kem,
          sigAlgorithm: this.currentSuite.sig,
          aeadAlgorithm: this.currentSuite.aead,
          hashAlgorithm: this.currentSuite.hash,
        });
      }
    }, context);
  }

  /**
   * Cleanup service resources
   */
  public async cleanup(): Promise<void> {
    this.pqService = null;
    await Logging.info("ZKIMCryptoAgilityService cleaned up");
  }

  /**
   * Update service configuration
   */
  public setConfig(config: Partial<CryptoAgilityConfig>): void {
    this.config = { ...this.config, ...config };
    if (config.defaultSuite) {
      this.currentSuite = config.defaultSuite;
    }
  }

  /**
   * Get current algorithm suite
   */
  public getCurrentSuite(): AlgorithmSuite {
    return { ...this.currentSuite };
  }

  /**
   * Set algorithm suite
   */
  public setSuite(suite: AlgorithmSuite): void {
    this.validateSuite(suite);
    this.currentSuite = suite;

    if (this.config.enableAuditLogging) {
      Logging.info("Algorithm suite changed", {
        version: suite.version,
        kem: suite.kem,
        sig: suite.sig,
      });
    }
  }

  // =============================================================================
  // Key Exchange Operations
  // =============================================================================

  /**
   * Generate key pair for key exchange
   */
  public generateKEMKeyPair(): MLKEMKeyPair {
    const pqService = this.getPQService();

    if (this.config.enableAuditLogging) {
      Logging.debug("Generating KEM key pair", {
        algorithm: this.currentSuite.kem,
      });
    }

    return pqService.generateKEMKeyPair();
  }

  /**
   * Encapsulate shared secret
   */
  public encapsulate(recipientPublicKey: Uint8Array): MLKEMEncapsulationResult {
    const pqService = this.getPQService();

    if (this.config.enableAuditLogging) {
      Logging.debug("Encapsulating shared secret", {
        algorithm: this.currentSuite.kem,
      });
    }

    return pqService.encapsulate(recipientPublicKey);
  }

  /**
   * Decapsulate shared secret
   */
  public decapsulate(cipherText: Uint8Array, secretKey: Uint8Array): Uint8Array {
    const pqService = this.getPQService();

    if (this.config.enableAuditLogging) {
      Logging.debug("Decapsulating shared secret", {
        algorithm: this.currentSuite.kem,
      });
    }

    return pqService.decapsulate(cipherText, secretKey);
  }

  // =============================================================================
  // Digital Signature Operations
  // =============================================================================

  /**
   * Generate key pair for digital signatures
   */
  public generateSigningKeyPair(): MLDSAKeyPair {
    const pqService = this.getPQService();

    if (this.config.enableAuditLogging) {
      Logging.debug("Generating signing key pair", {
        algorithm: this.currentSuite.sig,
      });
    }

    return pqService.generateDSAKeyPair();
  }

  /**
   * Sign a message
   */
  public sign(message: Uint8Array, secretKey: Uint8Array): MLDSASignature {
    const pqService = this.getPQService();

    if (this.config.enableAuditLogging) {
      Logging.debug("Signing message", {
        algorithm: this.currentSuite.sig,
        messageLength: message.length,
      });
    }

    return pqService.sign(message, secretKey);
  }

  /**
   * Verify a signature
   */
  public verify(
    message: Uint8Array,
    signature: Uint8Array,
    publicKey: Uint8Array
  ): boolean {
    const pqService = this.getPQService();

    if (this.config.enableAuditLogging) {
      Logging.debug("Verifying signature", {
        algorithm: this.currentSuite.sig,
        messageLength: message.length,
      });
    }

    return pqService.verify(message, signature, publicKey);
  }

  // =============================================================================
  // Algorithm Detection
  // =============================================================================

  /**
   * Detect algorithm suite from magic bytes
   */
  public detectSuiteFromMagic(magic: Uint8Array): ZKIMAlgorithmSuiteVersion {
    const magicStr = new TextDecoder().decode(magic.slice(0, 4));

    if (magicStr === "ZKIM") {
      return ZKIMAlgorithmSuiteVersion.V1_POST_QUANTUM;
    }

    throw new ServiceError("Unknown magic bytes", {
      code: PQErrorCode.UNSUPPORTED_ALGORITHM,
      details: { magic: magicStr },
    });
  }

  /**
   * Check if version is supported
   */
  public isVersionSupported(version: ZKIMAlgorithmSuiteVersion): boolean {
    // Only v1 (PQ-only) is supported
    return version === ZKIMAlgorithmSuiteVersion.V1_POST_QUANTUM;
  }

  /**
   * Get magic bytes for current suite
   */
  public getMagicBytes(): Uint8Array {
    if (this.currentSuite.version === ZKIMAlgorithmSuiteVersion.V1_POST_QUANTUM) {
      return new TextEncoder().encode("ZKIM");
    }

    throw new ServiceError("Unsupported algorithm suite version", {
      code: PQErrorCode.UNSUPPORTED_ALGORITHM,
      details: { version: this.currentSuite.version },
    });
  }

  /**
   * Get version number for current suite
   */
  public getVersionNumber(): number {
    return this.currentSuite.version;
  }

  // =============================================================================
  // Utility Methods
  // =============================================================================

  /**
   * Get supported algorithms
   */
  public getSupportedAlgorithms(): {
    kem: KEMAlgorithm[];
    sig: SignatureAlgorithm[];
    aead: AEADAlgorithm[];
    hash: HashAlgorithm[];
  } {
    return {
      kem: ["ML-KEM-768"],
      sig: ["ML-DSA-65"],
      aead: ["XChaCha20-Poly1305"],
      hash: ["BLAKE3"],
    };
  }

  /**
   * Get algorithm info for current suite
   */
  public getAlgorithmInfo(): {
    kem: { name: string; standard: string };
    sig: { name: string; standard: string };
    aead: { name: string };
    hash: { name: string };
  } {
    return {
      kem: { name: "ML-KEM-768", standard: "FIPS-203" },
      sig: { name: "ML-DSA-65", standard: "FIPS-204" },
      aead: { name: "XChaCha20-Poly1305" },
      hash: { name: "BLAKE3" },
    };
  }

  /**
   * Check if service is ready
   */
  public isReady(): boolean {
    return this.initialized && this.pqService !== null;
  }

  // =============================================================================
  // Private Methods
  // =============================================================================

  /**
   * Ensure service is initialized and return the PQ service
   */
  private getPQService(): ZKIMPostQuantumService {
    if (!this.initialized) {
      throw new ServiceError("ZKIMCryptoAgilityService not initialized", {
        code: PQErrorCode.NOT_INITIALIZED,
      });
    }
    if (!this.pqService) {
      throw new ServiceError("ZKIMCryptoAgilityService PQ service not initialized", {
        code: PQErrorCode.NOT_INITIALIZED,
      });
    }
    return this.pqService;
  }

  /**
   * Validate algorithm suite
   */
  private validateSuite(suite: AlgorithmSuite): void {
    // Only v1 (PQ-only) is supported
    if (suite.version !== ZKIMAlgorithmSuiteVersion.V1_POST_QUANTUM) {
      throw new ServiceError("Only v1 (post-quantum) algorithm suite is supported", {
        code: PQErrorCode.UNSUPPORTED_ALGORITHM,
        details: { version: suite.version },
      });
    }

    // Validate KEM algorithm
    if (suite.kem !== "ML-KEM-768") {
      throw new ServiceError("Unsupported KEM algorithm", {
        code: PQErrorCode.UNSUPPORTED_ALGORITHM,
        details: { kem: suite.kem },
      });
    }

    // Validate signature algorithm
    if (suite.sig !== "ML-DSA-65") {
      throw new ServiceError("Unsupported signature algorithm", {
        code: PQErrorCode.UNSUPPORTED_ALGORITHM,
        details: { sig: suite.sig },
      });
    }
  }
}

// Legacy alias for backward compatibility
export const CryptoAgilityService = ZKIMCryptoAgilityService;

// Export singleton instance getter
export function getZKIMCryptoAgilityService(): Promise<ZKIMCryptoAgilityService> {
  return ZKIMCryptoAgilityService.getServiceInstance<ZKIMCryptoAgilityService>();
}

// Legacy alias for backward compatibility
export const getCryptoAgilityService = getZKIMCryptoAgilityService;
