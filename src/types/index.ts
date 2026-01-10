/**
 * Post-Quantum Cryptography Type Definitions
 *
 * Types for NIST-standardized post-quantum algorithms:
 * - ML-KEM-768 (FIPS 203) - Key Encapsulation Mechanism
 * - ML-DSA-65 (FIPS 204) - Digital Signature Algorithm
 *
 * Note: This implementation uses NIST-standardized algorithms.
 * It is NOT FIPS 140-3 validated by an accredited laboratory.
 */

// =============================================================================
// Error Types
// =============================================================================

/**
 * Error context for structured error handling
 */
export interface ErrorContext {
  message: string;
  type: string;
  source: string;
  operation: string;
  timestamp: number;
  severity: "low" | "medium" | "high" | "critical";
  metadata?: Record<string, unknown>;
  [key: string]: unknown;
}

/**
 * Service result type for consistent return values
 */
export interface ServiceResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  errorCode?: string;
  context?: ErrorContext;
  metadata?: Record<string, unknown>;
}

/**
 * Service Error Class
 * Custom error class for service operations with structured error details
 */
export class ServiceError extends Error {
  public readonly code?: string;
  public readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    options?: {
      code?: string;
      details?: Record<string, unknown>;
    }
  ) {
    super(message);
    this.name = "ServiceError";
    this.code = options?.code;
    this.details = options?.details;
  }
}

// =============================================================================
// Post-Quantum Algorithm Constants
// =============================================================================

/**
 * ML-KEM-768 (FIPS 203) key and ciphertext sizes
 */
export const ML_KEM_768_SIZES = {
  PUBLIC_KEY: 1184,
  SECRET_KEY: 2400,
  CIPHERTEXT: 1088,
  SHARED_SECRET: 32,
} as const;

/**
 * ML-DSA-65 (FIPS 204) key and signature sizes
 */
export const ML_DSA_65_SIZES = {
  PUBLIC_KEY: 1952,
  SECRET_KEY: 4032,
  SIGNATURE: 3309,
} as const;

/**
 * Algorithm suite version identifiers
 */
export enum ZKIMAlgorithmSuiteVersion {
  /** Current: ML-DSA-65 (FIPS 204) + ML-KEM-768 (FIPS 203) */
  V1_POST_QUANTUM = 1,
}

// Legacy alias for backward compatibility
export const AlgorithmSuiteVersion = ZKIMAlgorithmSuiteVersion;

// =============================================================================
// Key Types
// =============================================================================

/**
 * ML-KEM-768 key pair for key encapsulation
 */
export interface MLKEMKeyPair {
  /** Public key (1,184 bytes) */
  publicKey: Uint8Array;
  /** Secret key (2,400 bytes) */
  secretKey: Uint8Array;
  /** Algorithm identifier */
  algorithm: "ML-KEM-768";
  /** NIST standard reference */
  standard: "FIPS-203";
}

/**
 * ML-DSA-65 key pair for digital signatures
 */
export interface MLDSAKeyPair {
  /** Public key (1,952 bytes) */
  publicKey: Uint8Array;
  /** Secret key (4,032 bytes) */
  secretKey: Uint8Array;
  /** Algorithm identifier */
  algorithm: "ML-DSA-65";
  /** NIST standard reference */
  standard: "FIPS-204";
}

/**
 * ML-KEM-768 encapsulation result
 */
export interface MLKEMEncapsulationResult {
  /** Ciphertext to send to recipient (1,088 bytes) */
  cipherText: Uint8Array;
  /** Shared secret for symmetric encryption (32 bytes) */
  sharedSecret: Uint8Array;
}

/**
 * ML-DSA-65 signature result
 */
export interface MLDSASignature {
  /** Digital signature (3,309 bytes) */
  signature: Uint8Array;
  /** Algorithm identifier */
  algorithm: "ML-DSA-65";
}

// =============================================================================
// Service Configuration
// =============================================================================

/**
 * Post-quantum service configuration
 */
export interface PostQuantumConfig {
  /** Enable Web Worker for non-blocking operations */
  useWebWorker: boolean;
  /** Enable signature compression */
  enableSignatureCompression: boolean;
  /** Cache generated key pairs */
  enableKeyCache: boolean;
  /** Maximum cached key pairs */
  maxCachedKeys: number;
}

/**
 * Default post-quantum configuration
 */
export const DEFAULT_PQ_CONFIG: PostQuantumConfig = {
  useWebWorker: true,
  enableSignatureCompression: true,
  enableKeyCache: true,
  maxCachedKeys: 10,
};

// =============================================================================
// Algorithm Suite
// =============================================================================

/**
 * Complete algorithm suite configuration
 */
export interface AlgorithmSuite {
  /** Suite version */
  version: ZKIMAlgorithmSuiteVersion;
  /** Key encapsulation mechanism */
  kem: "ML-KEM-768";
  /** Digital signature algorithm */
  sig: "ML-DSA-65";
  /** Authenticated encryption */
  aead: "XChaCha20-Poly1305";
  /** Hash function */
  hash: "BLAKE3";
  /** Key derivation function */
  kdf: "HKDF-BLAKE3";
}

/**
 * Default algorithm suite
 */
export const DEFAULT_ALGORITHM_SUITE: AlgorithmSuite = {
  version: ZKIMAlgorithmSuiteVersion.V1_POST_QUANTUM,
  kem: "ML-KEM-768",
  sig: "ML-DSA-65",
  aead: "XChaCha20-Poly1305",
  hash: "BLAKE3",
  kdf: "HKDF-BLAKE3",
};

// =============================================================================
// Error Codes
// =============================================================================

/**
 * Post-quantum specific error codes
 */
export enum PQErrorCode {
  /** Key generation failed */
  KEY_GENERATION_FAILED = "PQ_KEY_GENERATION_FAILED",
  /** Encapsulation failed */
  ENCAPSULATION_FAILED = "PQ_ENCAPSULATION_FAILED",
  /** Decapsulation failed */
  DECAPSULATION_FAILED = "PQ_DECAPSULATION_FAILED",
  /** Signature generation failed */
  SIGNATURE_FAILED = "PQ_SIGNATURE_FAILED",
  /** Signature verification failed */
  VERIFICATION_FAILED = "PQ_VERIFICATION_FAILED",
  /** Invalid key size */
  INVALID_KEY_SIZE = "PQ_INVALID_KEY_SIZE",
  /** Invalid signature size */
  INVALID_SIGNATURE_SIZE = "PQ_INVALID_SIGNATURE_SIZE",
  /** Invalid ciphertext size */
  INVALID_CIPHERTEXT_SIZE = "PQ_INVALID_CIPHERTEXT_SIZE",
  /** Algorithm not supported */
  UNSUPPORTED_ALGORITHM = "PQ_UNSUPPORTED_ALGORITHM",
  /** Library not initialized */
  NOT_INITIALIZED = "PQ_NOT_INITIALIZED",
  /** Unsupported version */
  UNSUPPORTED_VERSION = "PQ_UNSUPPORTED_VERSION",
  /** Decryption failed */
  DECRYPTION_FAILED = "PQ_DECRYPTION_FAILED",
}

// =============================================================================
// Validation Utilities
// =============================================================================

/**
 * Validate ML-KEM-768 public key size
 */
export function isValidMLKEMPublicKey(key: Uint8Array): boolean {
  return key.length === ML_KEM_768_SIZES.PUBLIC_KEY;
}

/**
 * Validate ML-KEM-768 secret key size
 */
export function isValidMLKEMSecretKey(key: Uint8Array): boolean {
  return key.length === ML_KEM_768_SIZES.SECRET_KEY;
}

/**
 * Validate ML-KEM-768 ciphertext size
 */
export function isValidMLKEMCiphertext(ct: Uint8Array): boolean {
  return ct.length === ML_KEM_768_SIZES.CIPHERTEXT;
}

/**
 * Validate ML-DSA-65 public key size
 */
export function isValidMLDSAPublicKey(key: Uint8Array): boolean {
  return key.length === ML_DSA_65_SIZES.PUBLIC_KEY;
}

/**
 * Validate ML-DSA-65 secret key size
 */
export function isValidMLDSASecretKey(key: Uint8Array): boolean {
  return key.length === ML_DSA_65_SIZES.SECRET_KEY;
}

/**
 * Validate ML-DSA-65 signature size
 */
export function isValidMLDSASignature(sig: Uint8Array): boolean {
  return sig.length === ML_DSA_65_SIZES.SIGNATURE;
}

// =============================================================================
// Serialization Types
// =============================================================================

/**
 * Serialized ML-KEM key pair (base64 encoded)
 */
export interface SerializedMLKEMKeyPair {
  publicKey: string;
  secretKey: string;
  algorithm: "ML-KEM-768";
  standard: "FIPS-203";
}

/**
 * Serialized ML-DSA key pair (base64 encoded)
 */
export interface SerializedMLDSAKeyPair {
  publicKey: string;
  secretKey: string;
  algorithm: "ML-DSA-65";
  standard: "FIPS-204";
}
