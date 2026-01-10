/**
 * @zkim-platform/post-quantum
 *
 * Production-ready, developer-friendly wrapper for NIST-standardized
 * post-quantum cryptography (ML-KEM-768, ML-DSA-65).
 *
 * @packageDocumentation
 */

// Services
export {
  ZKIMPostQuantumService,
  PostQuantumService,
  getZKIMPostQuantumService,
  getPostQuantumService,
} from "./services/post-quantum-service";

export {
  ZKIMCryptoAgilityService,
  CryptoAgilityService,
  getZKIMCryptoAgilityService,
  getCryptoAgilityService,
  type KEMAlgorithm,
  type SignatureAlgorithm,
  type AEADAlgorithm,
  type HashAlgorithm,
  type CryptoAgilityConfig,
} from "./services/crypto-agility-service";

// Utilities
export * from "./utils/post-quantum-utils";

// Types
export * from "./types";

// Base classes (for advanced usage)
export { ServiceBase, SingletonBase } from "./utils/singleton-base";
export { ErrorUtils, withTimeout } from "./utils/error-handling";
export { Logging, setLogger, getLogger, type Logger } from "./utils/logger";
