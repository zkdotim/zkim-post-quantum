/**
 * Post-Quantum Cryptography Utilities
 *
 * Utility functions for post-quantum cryptographic operations:
 * - Key serialization and deserialization
 * - Size validation
 * - Base64 encoding/decoding for transport
 * - Key fingerprinting
 *
 * Note: This implementation uses NIST-standardized algorithms.
 * It is NOT FIPS 140-3 validated by an accredited laboratory.
 */

import { blake3 } from "@noble/hashes/blake3.js";

import {
  ServiceError,
  MLKEMKeyPair,
  MLDSAKeyPair,
  SerializedMLKEMKeyPair,
  SerializedMLDSAKeyPair,
  ML_KEM_768_SIZES,
  ML_DSA_65_SIZES,
  isValidMLKEMPublicKey,
  isValidMLKEMSecretKey,
  isValidMLDSAPublicKey,
  isValidMLDSASecretKey,
  isValidMLDSASignature,
  isValidMLKEMCiphertext,
} from "../types";

// =============================================================================
// Base64 Encoding/Decoding
// =============================================================================

/**
 * Encode Uint8Array to base64 string
 */
export function encodeBase64(data: Uint8Array): string {
  // Browser-compatible base64 encoding
  const binString = Array.from(data, (byte) => String.fromCodePoint(byte)).join("");
  return btoa(binString);
}

/**
 * Decode base64 string to Uint8Array
 */
export function decodeBase64(base64: string): Uint8Array {
  const binString = atob(base64);
  return Uint8Array.from(binString, (char) => char.codePointAt(0) ?? 0);
}

// =============================================================================
// ML-KEM-768 Serialization
// =============================================================================

/**
 * Serialize ML-KEM-768 key pair to JSON-safe format
 */
export function serializeMLKEMKeyPair(keyPair: MLKEMKeyPair): SerializedMLKEMKeyPair {
  return {
    publicKey: encodeBase64(keyPair.publicKey),
    secretKey: encodeBase64(keyPair.secretKey),
    algorithm: "ML-KEM-768",
    standard: "FIPS-203",
  };
}

/**
 * Deserialize ML-KEM-768 key pair from JSON format
 */
export function deserializeMLKEMKeyPair(serialized: SerializedMLKEMKeyPair): MLKEMKeyPair {
  const publicKey = decodeBase64(serialized.publicKey);
  const secretKey = decodeBase64(serialized.secretKey);

  if (!isValidMLKEMPublicKey(publicKey)) {
    throw new ServiceError(
      `Invalid ML-KEM-768 public key size: expected ${ML_KEM_768_SIZES.PUBLIC_KEY}, got ${publicKey.length}`,
      { code: "INVALID_KEY_SIZE" }
    );
  }

  if (!isValidMLKEMSecretKey(secretKey)) {
    throw new ServiceError(
      `Invalid ML-KEM-768 secret key size: expected ${ML_KEM_768_SIZES.SECRET_KEY}, got ${secretKey.length}`,
      { code: "INVALID_KEY_SIZE" }
    );
  }

  return {
    publicKey,
    secretKey,
    algorithm: "ML-KEM-768",
    standard: "FIPS-203",
  };
}

/**
 * Serialize ML-KEM-768 public key only
 */
export function serializeMLKEMPublicKey(publicKey: Uint8Array): string {
  if (!isValidMLKEMPublicKey(publicKey)) {
    throw new ServiceError(
      `Invalid ML-KEM-768 public key size: expected ${ML_KEM_768_SIZES.PUBLIC_KEY}, got ${publicKey.length}`,
      { code: "INVALID_KEY_SIZE" }
    );
  }
  return encodeBase64(publicKey);
}

/**
 * Deserialize ML-KEM-768 public key
 */
export function deserializeMLKEMPublicKey(serialized: string): Uint8Array {
  const publicKey = decodeBase64(serialized);
  if (!isValidMLKEMPublicKey(publicKey)) {
    throw new ServiceError(
      `Invalid ML-KEM-768 public key size: expected ${ML_KEM_768_SIZES.PUBLIC_KEY}, got ${publicKey.length}`,
      { code: "INVALID_KEY_SIZE" }
    );
  }
  return publicKey;
}

/**
 * Serialize ML-KEM-768 ciphertext
 */
export function serializeMLKEMCiphertext(ciphertext: Uint8Array): string {
  if (!isValidMLKEMCiphertext(ciphertext)) {
    throw new ServiceError(
      `Invalid ML-KEM-768 ciphertext size: expected ${ML_KEM_768_SIZES.CIPHERTEXT}, got ${ciphertext.length}`,
      { code: "INVALID_CIPHERTEXT_SIZE" }
    );
  }
  return encodeBase64(ciphertext);
}

/**
 * Deserialize ML-KEM-768 ciphertext
 */
export function deserializeMLKEMCiphertext(serialized: string): Uint8Array {
  const ciphertext = decodeBase64(serialized);
  if (!isValidMLKEMCiphertext(ciphertext)) {
    throw new ServiceError(
      `Invalid ML-KEM-768 ciphertext size: expected ${ML_KEM_768_SIZES.CIPHERTEXT}, got ${ciphertext.length}`,
      { code: "INVALID_CIPHERTEXT_SIZE" }
    );
  }
  return ciphertext;
}

// =============================================================================
// ML-DSA-65 Serialization
// =============================================================================

/**
 * Serialize ML-DSA-65 key pair to JSON-safe format
 */
export function serializeMLDSAKeyPair(keyPair: MLDSAKeyPair): SerializedMLDSAKeyPair {
  return {
    publicKey: encodeBase64(keyPair.publicKey),
    secretKey: encodeBase64(keyPair.secretKey),
    algorithm: "ML-DSA-65",
    standard: "FIPS-204",
  };
}

/**
 * Deserialize ML-DSA-65 key pair from JSON format
 */
export function deserializeMLDSAKeyPair(serialized: SerializedMLDSAKeyPair): MLDSAKeyPair {
  const publicKey = decodeBase64(serialized.publicKey);
  const secretKey = decodeBase64(serialized.secretKey);

  if (!isValidMLDSAPublicKey(publicKey)) {
    throw new ServiceError(
      `Invalid ML-DSA-65 public key size: expected ${ML_DSA_65_SIZES.PUBLIC_KEY}, got ${publicKey.length}`,
      { code: "INVALID_KEY_SIZE" }
    );
  }

  if (!isValidMLDSASecretKey(secretKey)) {
    throw new ServiceError(
      `Invalid ML-DSA-65 secret key size: expected ${ML_DSA_65_SIZES.SECRET_KEY}, got ${secretKey.length}`,
      { code: "INVALID_KEY_SIZE" }
    );
  }

  return {
    publicKey,
    secretKey,
    algorithm: "ML-DSA-65",
    standard: "FIPS-204",
  };
}

/**
 * Serialize ML-DSA-65 public key only
 */
export function serializeMLDSAPublicKey(publicKey: Uint8Array): string {
  if (!isValidMLDSAPublicKey(publicKey)) {
    throw new ServiceError(
      `Invalid ML-DSA-65 public key size: expected ${ML_DSA_65_SIZES.PUBLIC_KEY}, got ${publicKey.length}`,
      { code: "INVALID_KEY_SIZE" }
    );
  }
  return encodeBase64(publicKey);
}

/**
 * Deserialize ML-DSA-65 public key
 */
export function deserializeMLDSAPublicKey(serialized: string): Uint8Array {
  const publicKey = decodeBase64(serialized);
  if (!isValidMLDSAPublicKey(publicKey)) {
    throw new ServiceError(
      `Invalid ML-DSA-65 public key size: expected ${ML_DSA_65_SIZES.PUBLIC_KEY}, got ${publicKey.length}`,
      { code: "INVALID_KEY_SIZE" }
    );
  }
  return publicKey;
}

/**
 * Serialize ML-DSA-65 signature
 */
export function serializeMLDSASignature(signature: Uint8Array): string {
  if (!isValidMLDSASignature(signature)) {
    throw new ServiceError(
      `Invalid ML-DSA-65 signature size: expected ${ML_DSA_65_SIZES.SIGNATURE}, got ${signature.length}`,
      { code: "INVALID_SIGNATURE_SIZE" }
    );
  }
  return encodeBase64(signature);
}

/**
 * Deserialize ML-DSA-65 signature
 */
export function deserializeMLDSASignature(serialized: string): Uint8Array {
  const signature = decodeBase64(serialized);
  if (!isValidMLDSASignature(signature)) {
    throw new ServiceError(
      `Invalid ML-DSA-65 signature size: expected ${ML_DSA_65_SIZES.SIGNATURE}, got ${signature.length}`,
      { code: "INVALID_SIGNATURE_SIZE" }
    );
  }
  return signature;
}

// =============================================================================
// Key Fingerprinting
// =============================================================================

/**
 * Generate fingerprint for ML-KEM-768 public key
 * Uses BLAKE3 truncated to 32 bytes (256 bits)
 */
export function fingerprintMLKEMPublicKey(publicKey: Uint8Array): string {
  if (!isValidMLKEMPublicKey(publicKey)) {
    throw new ServiceError("Invalid ML-KEM-768 public key", { code: "INVALID_KEY_SIZE" });
  }
  const hash = blake3(publicKey, { dkLen: 32 });
  return encodeBase64(hash);
}

/**
 * Generate fingerprint for ML-DSA-65 public key
 * Uses BLAKE3 truncated to 32 bytes (256 bits)
 */
export function fingerprintMLDSAPublicKey(publicKey: Uint8Array): string {
  if (!isValidMLDSAPublicKey(publicKey)) {
    throw new ServiceError("Invalid ML-DSA-65 public key", { code: "INVALID_KEY_SIZE" });
  }
  const hash = blake3(publicKey, { dkLen: 32 });
  return encodeBase64(hash);
}

/**
 * Generate short fingerprint (8 bytes) for display purposes
 */
export function shortFingerprint(publicKey: Uint8Array): string {
  const hash = blake3(publicKey, { dkLen: 8 });
  // Convert to hex for readable display
  return Array.from(hash)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// =============================================================================
// Size Utilities
// =============================================================================

/**
 * Get total size of ML-KEM-768 key pair
 */
export function getMLKEMKeyPairSize(): number {
  return ML_KEM_768_SIZES.PUBLIC_KEY + ML_KEM_768_SIZES.SECRET_KEY;
}

/**
 * Get total size of ML-DSA-65 key pair
 */
export function getMLDSAKeyPairSize(): number {
  return ML_DSA_65_SIZES.PUBLIC_KEY + ML_DSA_65_SIZES.SECRET_KEY;
}

/**
 * Calculate overhead for PQ signatures vs classical
 */
export function getSignatureOverhead(): {
  classical: number;
  postQuantum: number;
  increase: number;
  factor: number;
} {
  const classical = 64; // Reference: Ed25519 (deprecated, no longer used)
  const postQuantum = ML_DSA_65_SIZES.SIGNATURE;
  return {
    classical,
    postQuantum,
    increase: postQuantum - classical,
    factor: Math.round(postQuantum / classical),
  };
}

/**
 * Calculate overhead for PQ public keys vs classical
 */
export function getPublicKeyOverhead(): {
  kem: { classical: number; postQuantum: number; factor: number };
  sig: { classical: number; postQuantum: number; factor: number };
} {
  return {
    kem: {
      classical: 32, // Reference: X25519 (deprecated, no longer used)
      postQuantum: ML_KEM_768_SIZES.PUBLIC_KEY,
      factor: Math.round(ML_KEM_768_SIZES.PUBLIC_KEY / 32),
    },
    sig: {
      classical: 32, // Reference: Ed25519 (deprecated, no longer used)
      postQuantum: ML_DSA_65_SIZES.PUBLIC_KEY,
      factor: Math.round(ML_DSA_65_SIZES.PUBLIC_KEY / 32),
    },
  };
}

// =============================================================================
// Validation Utilities
// =============================================================================

/**
 * Validate all components of an ML-KEM-768 key pair
 */
export function validateMLKEMKeyPair(keyPair: MLKEMKeyPair): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!isValidMLKEMPublicKey(keyPair.publicKey)) {
    errors.push(
      `Invalid public key size: expected ${ML_KEM_768_SIZES.PUBLIC_KEY}, got ${keyPair.publicKey.length}`
    );
  }

  if (!isValidMLKEMSecretKey(keyPair.secretKey)) {
    errors.push(
      `Invalid secret key size: expected ${ML_KEM_768_SIZES.SECRET_KEY}, got ${keyPair.secretKey.length}`
    );
  }

  if (keyPair.algorithm !== "ML-KEM-768") {
    errors.push(`Invalid algorithm: expected ML-KEM-768, got ${String(keyPair.algorithm)}`);
  }

  if (keyPair.standard !== "FIPS-203") {
    errors.push(`Invalid standard: expected FIPS-203, got ${String(keyPair.standard)}`);
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validate all components of an ML-DSA-65 key pair
 */
export function validateMLDSAKeyPair(keyPair: MLDSAKeyPair): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!isValidMLDSAPublicKey(keyPair.publicKey)) {
    errors.push(
      `Invalid public key size: expected ${ML_DSA_65_SIZES.PUBLIC_KEY}, got ${keyPair.publicKey.length}`
    );
  }

  if (!isValidMLDSASecretKey(keyPair.secretKey)) {
    errors.push(
      `Invalid secret key size: expected ${ML_DSA_65_SIZES.SECRET_KEY}, got ${keyPair.secretKey.length}`
    );
  }

  if (keyPair.algorithm !== "ML-DSA-65") {
    errors.push(`Invalid algorithm: expected ML-DSA-65, got ${String(keyPair.algorithm)}`);
  }

  if (keyPair.standard !== "FIPS-204") {
    errors.push(`Invalid standard: expected FIPS-204, got ${String(keyPair.standard)}`);
  }

  return { valid: errors.length === 0, errors };
}

// =============================================================================
// Comparison Utilities
// =============================================================================

/**
 * Compare two public keys for equality (constant-time)
 */
export function comparePublicKeys(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) {
    return false;
  }

  // Constant-time comparison to prevent timing attacks
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    const aByte = a[i] ?? 0;
    const bByte = b[i] ?? 0;
    result |= aByte ^ bByte;
  }
  return result === 0;
}

/**
 * Compare two fingerprints for equality
 */
export function compareFingerprints(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }

  // Constant-time comparison
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    const aCode = a.charCodeAt(i) ?? 0;
    const bCode = b.charCodeAt(i) ?? 0;
    result |= aCode ^ bCode;
  }
  return result === 0;
}
