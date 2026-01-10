# @zkim-platform/post-quantum

Welcome to the documentation for `@zkim-platform/post-quantum`, a production-ready wrapper for NIST-standardized post-quantum cryptography.

## 📚 Documentation

| Guide | Description |
|-------|-------------|
| **[Getting Started](Getting-Started)** | Installation, setup, and your first operations |
| **[API Reference](API-Reference)** | Complete API documentation |
| **[Examples](Examples)** | Real-world usage patterns and code samples |
| **[Security Guide](Security)** | Security considerations and FIPS disclaimer |

## Quick Start

```bash
npm install @zkim-platform/post-quantum
```

```typescript
import { getZKIMPostQuantumService } from '@zkim-platform/post-quantum';

const service = await getZKIMPostQuantumService();
await service.initialize();

// Generate keys and use operations
const kemKeyPair = service.generateKEMKeyPair();
const dsaKeyPair = service.generateDSAKeyPair();
```

→ See **[Getting Started](Getting-Started)** for complete setup instructions.

## Algorithms

| Algorithm | Standard | Use Case |
|-----------|----------|----------|
| ML-KEM-768 | FIPS 203 | Key exchange |
| ML-DSA-65 | FIPS 204 | Digital signatures |

## ⚠️ FIPS Notice

This package uses NIST-standardized algorithms but is **NOT FIPS 140-3 validated**. See **[Security Guide](Security)** for details.

## Links

- [npm](https://www.npmjs.com/package/@zkim-platform/post-quantum)
- [GitHub](https://github.com/zkdotim/zkim-post-quantum)
- [Issues](https://github.com/zkdotim/zkim-post-quantum/issues)
