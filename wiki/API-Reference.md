# API Reference

Complete API documentation for `@zkim-platform/post-quantum`.

---

## ZKIMPostQuantumService

Main service for post-quantum cryptographic operations.

### Getting the Service Instance

```typescript
import { getZKIMPostQuantumService } from '@zkim-platform/post-quantum';

const service = await getZKIMPostQuantumService();
```

### Methods

#### `initialize(): Promise<void>`

Initializes the service and verifies @noble/post-quantum availability.

```typescript
await service.initialize();
```

**Throws:** `ServiceError` if initialization fails

#### `cleanup(): Promise<void>`

Cleans up service resources and clears key caches.

```typescript
await service.cleanup();
```

#### `setConfig(config: Partial<PostQuantumConfig>): void`

Updates service configuration.

```typescript
service.setConfig({
  enableKeyCache: true,
  maxCachedKeys: 20,
});
```

**Parameters:**
- `config` - Partial configuration object

#### `generateKEMKeyPair(): MLKEMKeyPair`

Generates ML-KEM-768 key pair for key exchange.

```typescript
const keyPair = service.generateKEMKeyPair();
// Returns: { publicKey, secretKey, algorithm, standard }
```

**Returns:** `MLKEMKeyPair` with:
- `publicKey`: 1,184 bytes
- `secretKey`: 2,400 bytes
- `algorithm`: "ML-KEM-768"
- `standard`: "FIPS-203"

#### `encapsulate(recipientPublicKey: Uint8Array): MLKEMEncapsulationResult`

Encapsulates a shared secret using recipient's public key.

```typescript
const { cipherText, sharedSecret } = service.encapsulate(recipientPublicKey);
```

**Parameters:**
- `recipientPublicKey` - Recipient's ML-KEM-768 public key (1,184 bytes)

**Returns:** `MLKEMEncapsulationResult` with:
- `cipherText`: 1,088 bytes
- `sharedSecret`: 32 bytes

**Throws:** `ServiceError` if public key is invalid

#### `decapsulate(cipherText: Uint8Array, secretKey: Uint8Array): Uint8Array`

Decapsulates a shared secret using own secret key.

```typescript
const sharedSecret = service.decapsulate(cipherText, secretKey);
```

**Parameters:**
- `cipherText` - Ciphertext from sender (1,088 bytes)
- `secretKey` - Own ML-KEM-768 secret key (2,400 bytes)

**Returns:** `Uint8Array` - Shared secret (32 bytes)

**Throws:** `ServiceError` if ciphertext or secret key is invalid

#### `generateDSAKeyPair(): MLDSAKeyPair`

Generates ML-DSA-65 key pair for digital signatures.

```typescript
const keyPair = service.generateDSAKeyPair();
// Returns: { publicKey, secretKey, algorithm, standard }
```

**Returns:** `MLDSAKeyPair` with:
- `publicKey`: 1,952 bytes
- `secretKey`: 4,032 bytes
- `algorithm`: "ML-DSA-65"
- `standard`: "FIPS-204"

#### `sign(message: Uint8Array, secretKey: Uint8Array): MLDSASignature`

Signs a message using ML-DSA-65.

```typescript
const signature = service.sign(message, secretKey);
```

**Parameters:**
- `message` - Message to sign (any length)
- `secretKey` - ML-DSA-65 secret key (4,032 bytes)

**Returns:** `MLDSASignature` with:
- `signature`: 3,309 bytes
- `algorithm`: "ML-DSA-65"

**Throws:** `ServiceError` if secret key is invalid

#### `verify(message: Uint8Array, signature: Uint8Array, publicKey: Uint8Array): boolean`

Verifies a signature using ML-DSA-65.

```typescript
const isValid = service.verify(message, signature, publicKey);
```

**Parameters:**
- `message` - Original message
- `signature` - Signature to verify (3,309 bytes)
- `publicKey` - Signer's ML-DSA-65 public key (1,952 bytes)

**Returns:** `boolean` - `true` if signature is valid, `false` otherwise

#### `getOrGenerateKEMKeyPair(keyId: string): MLKEMKeyPair`

Gets cached KEM key pair or generates new one.

```typescript
const keyPair = service.getOrGenerateKEMKeyPair('user-123');
```

**Parameters:**
- `keyId` - Unique identifier for the key pair

**Returns:** `MLKEMKeyPair`

#### `getOrGenerateDSAKeyPair(keyId: string): MLDSAKeyPair`

Gets cached DSA key pair or generates new one.

```typescript
const keyPair = service.getOrGenerateDSAKeyPair('user-123');
```

**Parameters:**
- `keyId` - Unique identifier for the key pair

**Returns:** `MLDSAKeyPair`

#### `clearKeyCache(): void`

Clears all cached key pairs.

```typescript
service.clearKeyCache();
```

#### `getAlgorithmInfo(): { kem: {...}, dsa: {...} }`

Returns information about supported algorithms.

```typescript
const info = service.getAlgorithmInfo();
```

**Returns:** Object with algorithm information

#### `isReady(): boolean`

Checks if service is initialized and ready.

```typescript
if (service.isReady()) {
  // Service is ready
}
```

**Returns:** `boolean`

---

## ZKIMCryptoAgilityService

Service for crypto-agility framework operations.

### Getting the Service Instance

```typescript
import { getZKIMCryptoAgilityService } from '@zkim-platform/post-quantum';

const service = await getZKIMCryptoAgilityService();
```

### Methods

#### `initialize(): Promise<void>`

Initializes the crypto-agility service.

```typescript
await service.initialize();
```

#### `cleanup(): Promise<void>`

Cleans up service resources.

```typescript
await service.cleanup();
```

#### `getCurrentSuite(): AlgorithmSuite`

Returns the current algorithm suite.

```typescript
const suite = service.getCurrentSuite();
```

**Returns:** `AlgorithmSuite` with version, kem, sig, aead, hash, kdf

#### `setSuite(suite: AlgorithmSuite): void`

Sets the algorithm suite.

```typescript
service.setSuite({
  version: ZKIMAlgorithmSuiteVersion.V1_POST_QUANTUM,
  kem: 'ML-KEM-768',
  sig: 'ML-DSA-65',
  aead: 'XChaCha20-Poly1305',
  hash: 'BLAKE3',
  kdf: 'HKDF-BLAKE3',
});
```

**Throws:** `ServiceError` if suite is invalid

#### `generateKEMKeyPair(): MLKEMKeyPair`

Generates KEM key pair using current suite.

```typescript
const keyPair = service.generateKEMKeyPair();
```

#### `encapsulate(recipientPublicKey: Uint8Array): MLKEMEncapsulationResult`

Encapsulates shared secret using current suite.

```typescript
const result = service.encapsulate(recipientPublicKey);
```

#### `decapsulate(cipherText: Uint8Array, secretKey: Uint8Array): Uint8Array`

Decapsulates shared secret using current suite.

```typescript
const sharedSecret = service.decapsulate(cipherText, secretKey);
```

#### `generateSigningKeyPair(): MLDSAKeyPair`

Generates signing key pair using current suite.

```typescript
const keyPair = service.generateSigningKeyPair();
```

#### `sign(message: Uint8Array, secretKey: Uint8Array): MLDSASignature`

Signs message using current suite.

```typescript
const signature = service.sign(message, secretKey);
```

#### `verify(message: Uint8Array, signature: Uint8Array, publicKey: Uint8Array): boolean`

Verifies signature using current suite.

```typescript
const isValid = service.verify(message, signature, publicKey);
```

#### `detectSuiteFromMagic(magic: Uint8Array): ZKIMAlgorithmSuiteVersion`

Detects algorithm suite version from magic bytes.

```typescript
const version = service.detectSuiteFromMagic(magicBytes);
```

**Throws:** `ServiceError` if magic bytes are unknown

#### `isVersionSupported(version: ZKIMAlgorithmSuiteVersion): boolean`

Checks if algorithm suite version is supported.

```typescript
const supported = service.isVersionSupported(version);
```

#### `getMagicBytes(): Uint8Array`

Returns magic bytes for current suite.

```typescript
const magic = service.getMagicBytes();
```

#### `getVersionNumber(): number`

Returns current algorithm suite version number.

```typescript
const version = service.getVersionNumber();
```

#### `getSupportedAlgorithms(): { kem: string[], sig: string[], aead: string[], hash: string[] }`

Returns list of supported algorithms.

```typescript
const supported = service.getSupportedAlgorithms();
```

#### `getAlgorithmInfo(): { kem: {...}, sig: {...}, aead: {...}, hash: {...} }`

Returns detailed algorithm information.

```typescript
const info = service.getAlgorithmInfo();
```

#### `isReady(): boolean`

Checks if service is initialized and ready.

```typescript
if (service.isReady()) {
  // Service is ready
}
```

---

## Utility Functions

### Key Serialization

#### `serializeMLKEMKeyPair(keyPair: MLKEMKeyPair): SerializedMLKEMKeyPair`

Serializes ML-KEM-768 key pair to JSON-safe format.

```typescript
import { serializeMLKEMKeyPair } from '@zkim-platform/post-quantum';

const serialized = serializeMLKEMKeyPair(keyPair);
```

#### `deserializeMLKEMKeyPair(serialized: SerializedMLKEMKeyPair): MLKEMKeyPair`

Deserializes ML-KEM-768 key pair from JSON-safe format.

```typescript
import { deserializeMLKEMKeyPair } from '@zkim-platform/post-quantum';

const keyPair = deserializeMLKEMKeyPair(serialized);
```

#### `serializeMLDSAKeyPair(keyPair: MLDSAKeyPair): SerializedMLDSAKeyPair`

Serializes ML-DSA-65 key pair to JSON-safe format.

```typescript
import { serializeMLDSAKeyPair } from '@zkim-platform/post-quantum';

const serialized = serializeMLDSAKeyPair(keyPair);
```

#### `deserializeMLDSAKeyPair(serialized: SerializedMLDSAKeyPair): MLDSAKeyPair`

Deserializes ML-DSA-65 key pair from JSON-safe format.

```typescript
import { deserializeMLDSAKeyPair } from '@zkim-platform/post-quantum';

const keyPair = deserializeMLDSAKeyPair(serialized);
```

### Key Fingerprinting

#### `fingerprintMLKEMPublicKey(publicKey: Uint8Array): string`

Generates BLAKE3 fingerprint for ML-KEM-768 public key.

```typescript
import { fingerprintMLKEMPublicKey } from '@zkim-platform/post-quantum';

const fingerprint = fingerprintMLKEMPublicKey(publicKey);
```

#### `fingerprintMLDSAPublicKey(publicKey: Uint8Array): string`

Generates BLAKE3 fingerprint for ML-DSA-65 public key.

```typescript
import { fingerprintMLDSAPublicKey } from '@zkim-platform/post-quantum';

const fingerprint = fingerprintMLDSAPublicKey(publicKey);
```

#### `shortFingerprint(publicKey: Uint8Array): string`

Generates short (8-byte) fingerprint for display.

```typescript
import { shortFingerprint } from '@zkim-platform/post-quantum';

const short = shortFingerprint(publicKey);
```

### Validation

#### `validateMLKEMKeyPair(keyPair: MLKEMKeyPair): ValidationResult`

Validates ML-KEM-768 key pair.

```typescript
import { validateMLKEMKeyPair } from '@zkim-platform/post-quantum';

const result = validateMLKEMKeyPair(keyPair);
if (!result.valid) {
  console.error(result.errors);
}
```

#### `validateMLDSAKeyPair(keyPair: MLDSAKeyPair): ValidationResult`

Validates ML-DSA-65 key pair.

```typescript
import { validateMLDSAKeyPair } from '@zkim-platform/post-quantum';

const result = validateMLDSAKeyPair(keyPair);
```

---

## Types

### MLKEMKeyPair

```typescript
interface MLKEMKeyPair {
  publicKey: Uint8Array;  // 1,184 bytes
  secretKey: Uint8Array;  // 2,400 bytes
  algorithm: "ML-KEM-768";
  standard: "FIPS-203";
}
```

### MLDSAKeyPair

```typescript
interface MLDSAKeyPair {
  publicKey: Uint8Array;  // 1,952 bytes
  secretKey: Uint8Array;  // 4,032 bytes
  algorithm: "ML-DSA-65";
  standard: "FIPS-204";
}
```

### MLKEMEncapsulationResult

```typescript
interface MLKEMEncapsulationResult {
  cipherText: Uint8Array;    // 1,088 bytes
  sharedSecret: Uint8Array;  // 32 bytes
}
```

### MLDSASignature

```typescript
interface MLDSASignature {
  signature: Uint8Array;  // 3,309 bytes
  algorithm: "ML-DSA-65";
}
```

### ServiceError

```typescript
class ServiceError extends Error {
  code: string;
  details?: Record<string, unknown>;
}
```

---

## Error Codes

- `PQ_INVALID_KEY_SIZE` - Invalid key size
- `PQ_INVALID_CIPHERTEXT_SIZE` - Invalid ciphertext size
- `PQ_INVALID_SIGNATURE_SIZE` - Invalid signature size
- `PQ_KEY_GENERATION_FAILED` - Key generation failed
- `PQ_ENCAPSULATION_FAILED` - Encapsulation failed
- `PQ_DECAPSULATION_FAILED` - Decapsulation failed
- `PQ_SIGNATURE_FAILED` - Signature generation failed
- `PQ_NOT_INITIALIZED` - Service not initialized

---

For more examples, see the [Examples](Examples) page.
