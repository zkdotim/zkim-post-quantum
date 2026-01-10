# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-01-10

### Added

**Core Services:**
- `ZKIMPostQuantumService` - Main post-quantum cryptography service
- `ZKIMCryptoAgilityService` - Crypto-agility framework
- ML-KEM-768 (FIPS 203) key exchange operations
- ML-DSA-65 (FIPS 204) digital signature operations

**Utilities:**
- Key serialization/deserialization (Base64, JSON-safe)
- Key fingerprinting (BLAKE3-based)
- Key validation functions

**Documentation:**
- Complete README with quick start
- Wiki (Home, Getting Started, API Reference, Examples, Security)
- 4 example files

**Testing:**
- 97 tests (unit + integration)
- 77%+ code coverage

**Infrastructure:**
- GitHub Actions (CI, publish, release)
- ESLint and TypeScript configuration
- Tsup bundling

### Technical Details

- Package: `@zkim-platform/post-quantum`
- License: MIT
- Node.js: >= 20.0.0
- TypeScript: >= 5.0.0

### Dependencies

- `@noble/post-quantum` - NIST algorithms
- `@noble/hashes` - BLAKE3
- `libsodium-wrappers-sumo` - Secure random
