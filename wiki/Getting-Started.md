# Getting Started

Get up and running with `@zkim-platform/post-quantum` in 5 minutes.

## Installation

```bash
npm install @zkim-platform/post-quantum
```

**Requirements:**
- Node.js >= 20.0.0
- TypeScript >= 5.0.0 (recommended)
- Browser: ES2020+ support

## Basic Setup

### 1. Initialize the Service

```typescript
import { getZKIMPostQuantumService } from '@zkim-platform/post-quantum';

const service = await getZKIMPostQuantumService();
await service.initialize();
```

### 2. Generate Keys

```typescript
// ML-KEM-768 for key exchange
const kemKeyPair = service.generateKEMKeyPair();

// ML-DSA-65 for signatures
const dsaKeyPair = service.generateDSAKeyPair();
```

### 3. Key Exchange

```typescript
// Encapsulate (sender side)
const { cipherText, sharedSecret } = service.encapsulate(recipientPublicKey);

// Decapsulate (recipient side)
const sharedSecret = service.decapsulate(cipherText, recipientSecretKey);
```

### 4. Digital Signatures

```typescript
// Sign
const message = new TextEncoder().encode('Hello, World!');
const signature = service.sign(message, dsaKeyPair.secretKey);

// Verify
const isValid = service.verify(message, signature.signature, dsaKeyPair.publicKey);
```

### 5. Cleanup

```typescript
await service.cleanup();
```

## Error Handling

```typescript
import { ServiceError } from '@zkim-platform/post-quantum';

try {
  const result = service.encapsulate(recipientPublicKey);
} catch (error) {
  if (error instanceof ServiceError) {
    console.error('Code:', error.code);
    console.error('Message:', error.message);
  }
}
```

## Configuration

```typescript
service.setConfig({
  enableKeyCache: true,
  maxCachedKeys: 10,
});
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Service not initialized | Call `await service.initialize()` before use |
| Invalid key sizes | Use keys from `generateKEMKeyPair()` or `deserializeMLKEMKeyPair()` |
| TypeScript errors | Ensure TypeScript 5.0+ and proper `tsconfig.json` |

## Next Steps

- **[Examples](Examples)** - Real-world usage patterns
- **[API Reference](API-Reference)** - Complete documentation
- **[Security Guide](Security)** - Best practices
