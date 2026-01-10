# Examples

Real-world usage examples for `@zkim-platform/post-quantum`.

---

## Key Exchange

### Two-Party Exchange

```typescript
import { getZKIMPostQuantumService } from '@zkim-platform/post-quantum';

async function keyExchange() {
  const service = await getZKIMPostQuantumService();
  await service.initialize();

  // Both parties generate keys
  const aliceKeys = service.generateKEMKeyPair();
  const bobKeys = service.generateKEMKeyPair();

  // Alice encapsulates to Bob
  const { cipherText, sharedSecret: aliceSecret } = 
    service.encapsulate(bobKeys.publicKey);

  // Bob decapsulates
  const bobSecret = service.decapsulate(cipherText, bobKeys.secretKey);

  // Both have same shared secret
  console.log('Match:', aliceSecret.every((b, i) => b === bobSecret[i]));

  await service.cleanup();
}
```

---

## Message Signing

### Sign and Verify

```typescript
import { getZKIMPostQuantumService } from '@zkim-platform/post-quantum';

async function signMessage() {
  const service = await getZKIMPostQuantumService();
  await service.initialize();

  const signingKeys = service.generateDSAKeyPair();
  const message = new TextEncoder().encode('Hello, World!');

  // Sign
  const signature = service.sign(message, signingKeys.secretKey);

  // Verify
  const isValid = service.verify(
    message,
    signature.signature,
    signingKeys.publicKey
  );

  console.log('Valid:', isValid);
  await service.cleanup();
}
```

---

## Key Serialization

### Store and Restore Keys

```typescript
import {
  getZKIMPostQuantumService,
  serializeMLKEMKeyPair,
  deserializeMLKEMKeyPair,
} from '@zkim-platform/post-quantum';

async function serializeKeys() {
  const service = await getZKIMPostQuantumService();
  await service.initialize();

  const keyPair = service.generateKEMKeyPair();

  // Serialize (JSON-safe for storage)
  const serialized = serializeMLKEMKeyPair(keyPair);

  // Deserialize
  const restored = deserializeMLKEMKeyPair(serialized);

  console.log('Match:', keyPair.publicKey.every(
    (b, i) => b === restored.publicKey[i]
  ));

  await service.cleanup();
}
```

---

## Key Fingerprinting

```typescript
import {
  getZKIMPostQuantumService,
  fingerprintMLKEMPublicKey,
  shortFingerprint,
} from '@zkim-platform/post-quantum';

async function fingerprintKeys() {
  const service = await getZKIMPostQuantumService();
  await service.initialize();

  const keyPair = service.generateKEMKeyPair();

  // Full fingerprint (hex)
  const full = fingerprintMLKEMPublicKey(keyPair.publicKey);

  // Short fingerprint (for display)
  const short = shortFingerprint(keyPair.publicKey);

  console.log('Full:', full);
  console.log('Short:', short);

  await service.cleanup();
}
```

---

## Key Caching

```typescript
async function keyCaching() {
  const service = await getZKIMPostQuantumService();
  await service.initialize();

  service.setConfig({ enableKeyCache: true, maxCachedKeys: 10 });

  // Get or generate (cached)
  const key1 = service.getOrGenerateKEMKeyPair('user-123');
  const key2 = service.getOrGenerateKEMKeyPair('user-123');

  console.log('Same key:', key1 === key2); // true

  service.clearKeyCache();
  await service.cleanup();
}
```

---

## Crypto-Agility

```typescript
import { getZKIMCryptoAgilityService } from '@zkim-platform/post-quantum';

async function cryptoAgility() {
  const service = await getZKIMCryptoAgilityService();
  await service.initialize();

  // Get current algorithm suite
  const suite = service.getCurrentSuite();
  console.log('Suite:', suite);

  // All operations use the current suite
  const keyPair = service.generateKEMKeyPair();
  const encapsulation = service.encapsulate(keyPair.publicKey);

  await service.cleanup();
}
```

---

## Error Handling

```typescript
import { getZKIMPostQuantumService, ServiceError } from '@zkim-platform/post-quantum';

async function errorHandling() {
  const service = await getZKIMPostQuantumService();
  await service.initialize();

  try {
    // Invalid key size
    service.encapsulate(new Uint8Array(32));
  } catch (error) {
    if (error instanceof ServiceError) {
      console.error('Code:', error.code);
      console.error('Message:', error.message);
    }
  }

  await service.cleanup();
}
```

---

## Running Examples

```bash
npx tsx examples/basic-usage.ts
npx tsx examples/key-exchange.ts
npx tsx examples/message-signing.ts
npx tsx examples/crypto-agility.ts
```

---

**See also:** [API Reference](API-Reference) | [Security Guide](Security)
