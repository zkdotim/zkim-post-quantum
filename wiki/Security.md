# Security Guide

Security considerations and best practices for `@zkim-platform/post-quantum`.

---

## ⚠️ FIPS Validation Disclaimer

**CRITICAL:** This package uses **NIST-standardized algorithms (FIPS 203/204)**, but is **NOT FIPS 140-3 validated**.

| Status | Description |
|--------|-------------|
| ✅ | Uses NIST-standardized algorithms (ML-KEM-768, ML-DSA-65) |
| ✅ | Follows FIPS 203/204 specifications |
| ❌ | NOT validated by accredited laboratory |
| ❌ | NOT certified for government use requiring FIPS |

**For FIPS compliance:** Use FIPS-validated cryptographic modules from accredited vendors.

---

## Best Practices

### Key Management

| ✅ Do | ❌ Don't |
|-------|----------|
| Store secret keys encrypted at rest | Hardcode keys in source |
| Use key derivation from authentication | Share secret keys |
| Rotate keys regularly | Log secret keys |
| Verify keys using fingerprints | Transmit secret keys |
| Zero out keys when done | Reuse keys for different purposes |

### Key Exchange

| ✅ Do | ❌ Don't |
|-------|----------|
| Verify public key fingerprints | Trust unverified keys |
| Use authenticated channels | Skip validation |
| Validate ciphertext sizes | Reuse shared secrets |

### Digital Signatures

| ✅ Do | ❌ Don't |
|-------|----------|
| Verify signatures immediately | Skip verification |
| Use unique keys per signer | Reuse signing keys |
| Check signature sizes | Trust unverified signatures |

---

## Algorithm Security

### ML-KEM-768 (FIPS 203)

- **Security Level:** NIST Level 3
- **Public Key:** 1,184 bytes
- **Secret Key:** 2,400 bytes
- **Ciphertext:** 1,088 bytes
- **Shared Secret:** 32 bytes
- **Properties:** Post-quantum secure, IND-CCA2

### ML-DSA-65 (FIPS 204)

- **Security Level:** NIST Level 3
- **Public Key:** 1,952 bytes
- **Secret Key:** 4,032 bytes
- **Signature:** 3,309 bytes
- **Properties:** Post-quantum secure, EUF-CMA

---

## Implementation Security

| Feature | Implementation |
|---------|----------------|
| Random generation | `libsodium-wrappers-sumo` (cryptographically secure) |
| Key comparison | Constant-time operations |
| Error handling | No information leakage |
| Input validation | All inputs validated |

---

## Threat Model

### Protected Against

- ✅ Quantum computer attacks
- ✅ Timing attacks (constant-time operations)
- ✅ Invalid input attacks
- ✅ Key size attacks

### Not Protected Against

- ⚠️ Side-channel attacks (not specifically hardened)
- ⚠️ Physical key extraction

---

## Vulnerability Reporting

**DO NOT** open public issues for security vulnerabilities.

**Report to:**
- Email: security@zk.im
- GitHub Security Advisory: Use "Report a vulnerability" button

**Include:**
- Description
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

**Response:**
- Initial response: 48 hours
- Assessment: 7 days
- Fix: Depends on severity

---

## Compliance

| Use Case | Suitable? |
|----------|-----------|
| Commercial software | ✅ Yes |
| Open-source projects | ✅ Yes |
| Research/development | ✅ Yes |
| Government (FIPS required) | ❌ No |
| Regulated industries (certified required) | ❌ No |

---

## Resources

- [NIST Post-Quantum Cryptography](https://csrc.nist.gov/projects/post-quantum-cryptography)
- [FIPS 203 (ML-KEM)](https://csrc.nist.gov/pubs/fips/203/final)
- [FIPS 204 (ML-DSA)](https://csrc.nist.gov/pubs/fips/204/final)
