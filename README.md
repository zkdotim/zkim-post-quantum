<p align="center">
  <img src="./zkim-logo.png" alt="ZKIM" width="120" height="120" />
</p>

<h1 align="center">@zkim-platform/post-quantum</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/@zkim-platform/post-quantum"><img src="https://img.shields.io/npm/v/@zkim-platform/post-quantum" alt="npm version" /></a>
  <a href="https://www.npmjs.com/package/@zkim-platform/post-quantum"><img src="https://img.shields.io/npm/dm/@zkim-platform/post-quantum" alt="npm downloads" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.9-blue" alt="TypeScript" /></a>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-18%2B-green" alt="Node.js" /></a>
  <img src="https://img.shields.io/badge/coverage-77%25-brightgreen" alt="Test Coverage" />
  <a href="https://github.com/zkdotim/zkim-post-quantum/actions/workflows/ci.yml"><img src="https://github.com/zkdotim/zkim-post-quantum/actions/workflows/ci.yml/badge.svg?branch=main" alt="Build Status" /></a>
</p>

<p align="center">
  Production-ready, developer-friendly wrapper for NIST-standardized post-quantum cryptography (ML-KEM-768, ML-DSA-65).
</p>

---

Protect your applications against future quantum computer attacks with production-ready post-quantum cryptography. Built on NIST-standardized algorithms (FIPS 203/204) with comprehensive error handling, key management, and crypto-agility.

## Who is this for?

- Developers building secure communication or encryption systems
- Applications requiring long-term confidentiality (store-now-decrypt-later resistance)
- Projects that need post-quantum key exchange and signatures
- Teams looking for production-ready cryptographic infrastructure

---

## 🚀 Quick Start

### Installation

```bash
npm install @zkim-platform/post-quantum
```

### Basic Usage (5 minutes)

```typescript
import { getZKIMPostQuantumService } from '@zkim-platform/post-quantum';

// 1. Get service instance (singleton)
const service = await getZKIMPostQuantumService();

// 2. Initialize (one-time setup)
await service.initialize();

// 3. Generate keys
const kemKeyPair = service.generateKEMKeyPair();
const dsaKeyPair = service.generateDSAKeyPair();

// 4. Use operations
const { cipherText, sharedSecret } = service.encapsulate(recipientPublicKey);
const signature = service.sign(message, dsaKeyPair.secretKey);
const isValid = service.verify(message, signature.signature, dsaKeyPair.publicKey);
```

### Key Exchange (10-15 minutes)

```typescript
import { getZKIMPostQuantumService } from '@zkim-platform/post-quantum';

// Alice's side
const aliceService = await getZKIMPostQuantumService();
await aliceService.initialize();
const aliceKeys = aliceService.generateKEMKeyPair();

// Bob's side
const bobService = await getZKIMPostQuantumService();
await bobService.initialize();
const bobKeys = bobService.generateKEMKeyPair();

// Alice encapsulates to Bob
const { cipherText, sharedSecret: aliceSecret } = aliceService.encapsulate(bobKeys.publicKey);

// Bob decapsulates
const bobSecret = bobService.decapsulate(cipherText, bobKeys.secretKey);
// Both now have the same shared secret for encryption
```

### Message Signing (10 minutes)

```typescript
import { getZKIMPostQuantumService } from '@zkim-platform/post-quantum';

const service = await getZKIMPostQuantumService();
await service.initialize();

// Generate signing keys
const signingKeys = service.generateDSAKeyPair();

// Sign message
const message = new TextEncoder().encode('Hello, World!');
const signature = service.sign(message, signingKeys.secretKey);

// Verify signature
const isValid = service.verify(message, signature.signature, signingKeys.publicKey);
```

---

## 📚 Documentation

📖 **[Full Documentation → Wiki](https://github.com/zkdotim/zkim-post-quantum/wiki)**

- [Getting Started](https://github.com/zkdotim/zkim-post-quantum/wiki/Getting-Started) - Installation and first steps
- [API Reference](https://github.com/zkdotim/zkim-post-quantum/wiki/API-Reference) - Complete API documentation
- [Examples](https://github.com/zkdotim/zkim-post-quantum/wiki/Examples) - Real-world usage patterns
- [Security](https://github.com/zkdotim/zkim-post-quantum/wiki/Security) - Security considerations, FIPS disclaimer

---

## ✨ Features

### 🔐 Post-Quantum Cryptography

- **ML-KEM-768 (FIPS 203)** - Key Encapsulation Mechanism for secure key exchange
- **ML-DSA-65 (FIPS 204)** - Digital Signature Algorithm for message authentication

### 🛠️ Production-Ready Features

- **Service Architecture** - Singleton pattern with initialization/cleanup lifecycle
- **Error Handling** - Comprehensive validation with clear error messages
- **Key Management** - Serialization, fingerprinting, caching
- **Crypto-Agility** - Algorithm suite abstraction for future-proofing
- **Type Safety** - Full TypeScript support with complete type definitions

### 📦 Developer Experience

- **Simple API** - 3-4 methods for most use cases
- **Well-Documented** - Complete documentation with examples
- **Battle-Tested** - Used in production ZKIM platform
- **Zero Dependencies on ZKIM** - Fully standalone package

---

## ⚠️ FIPS Validation Disclaimer

**CRITICAL:** This package uses **NIST-standardized algorithms (FIPS 203/204)**, but the **implementation itself is NOT FIPS 140-3 validated** by an accredited laboratory.

**What this means:**
- ✅ Uses NIST-standardized algorithms (ML-KEM-768, ML-DSA-65)
- ✅ Follows FIPS 203/204 specifications
- ✅ Implements algorithms according to NIST standards
- ❌ **Implementation not validated by accredited lab**
- ❌ **Not certified for government use requiring FIPS validation**

**For FIPS-validated implementations:**
- Use FIPS-validated cryptographic modules from accredited vendors
- Obtain FIPS 140-3 validation from accredited laboratory
- Follow government compliance requirements

See [Security Documentation](https://github.com/zkdotim/zkim-post-quantum/wiki/Security) for details.

---

## 📋 Requirements

- **Node.js**: >= 18.0.0
- **TypeScript**: >= 5.0.0 (recommended)
- **Browser**: Modern browsers with ES2020+ support

---

## 🏗️ Key Serialization

```typescript
import { serializeMLKEMKeyPair, deserializeMLKEMKeyPair } from '@zkim-platform/post-quantum';

// Serialize for storage/transport
const serialized = serializeMLKEMKeyPair(keyPair); // JSON-safe

// Deserialize later
const restored = deserializeMLKEMKeyPair(serialized);
```

---

## 📖 Examples

See the [Examples Wiki](https://github.com/zkdotim/zkim-post-quantum/wiki/Examples) for:
- Basic key generation
- Key exchange between parties
- Message signing and verification
- Crypto-agility framework usage
- Integration patterns

---

## 🤝 Contributing

Contributions are welcome! Please see our [Contributing Guide](https://github.com/zkdotim/zkim-post-quantum/wiki/Contributing) for details.

---

## 📄 License

MIT License - see [LICENSE](./LICENSE) for details.

---

## 🔗 Links

- **npm**: https://www.npmjs.com/package/@zkim-platform/post-quantum
- **GitHub**: https://github.com/zkdotim/zkim-post-quantum
- **Documentation**: https://github.com/zkdotim/zkim-post-quantum/wiki
- **Issues**: https://github.com/zkdotim/zkim-post-quantum/issues

---

## Provenance

This package is published with **npm Provenance** (build attestation) to ensure authenticity and integrity.

**What is Provenance?**
Provenance provides verifiable information about how and where this package was built:
- ✅ **Built and signed on:** GitHub Actions
- ✅ **Source Commit:** Links to exact GitHub commit
- ✅ **Build File:** Links to GitHub Actions workflow
- ✅ **Public Ledger:** Transparency log entry (immutable record)

**Why it matters:**
- Verifies package authenticity
- Shows exact source code used
- Provides build environment details
- Creates immutable audit trail
- Enhances supply chain security

**Verify locally:**
```bash
npm audit signatures
```

For more information, see [npm Provenance Documentation](https://docs.npmjs.com/generating-provenance-statements/).

---

## Key Technologies

Built on top of:
- [@noble/post-quantum](https://github.com/paulmillr/noble-post-quantum) - ML-KEM-768 and ML-DSA-65 algorithms
- [@noble/hashes](https://github.com/paulmillr/noble-hashes) - BLAKE3 hashing
- [libsodium-wrappers-sumo](https://github.com/jedisct1/libsodium.js) - Secure random generation

---

**Made with ❤️ by the ZKIM Team**
