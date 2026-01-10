# Contributing to @zkim-platform/post-quantum

Thank you for your interest in contributing! This document provides guidelines for contributing.

## Getting Started

1. **Fork the repository**
2. **Clone your fork:**
   ```bash
   git clone https://github.com/your-username/zkim-post-quantum.git
   cd zkim-post-quantum
   ```

3. **Add upstream remote:**
   ```bash
   git remote add upstream https://github.com/zkdotim/zkim-post-quantum.git
   ```

4. **Create a branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Development Setup

### Prerequisites

- Node.js 20+
- npm 9+

### Installation

```bash
npm install
npm run build
npm test
```

### Available Scripts

- `npm run build` - Build the package
- `npm test` - Run tests
- `npm run test:coverage` - Generate coverage report
- `npm run lint` - Run ESLint
- `npm run typecheck` - Type check

## Coding Standards

### TypeScript

- **Strict typing** - No `any` types
- **Explicit return types** - Functions should have explicit return types

### Security Requirements

- ✅ Use `libsodium-wrappers-sumo` for secure random
- ✅ Use `@noble/post-quantum` for PQ algorithms
- ✅ Use `@noble/hashes` for BLAKE3
- ❌ Never use `Math.random()`
- ❌ Never use Web Crypto API

### Error Handling

- Use `ServiceError` for all errors
- Provide clear error messages
- Never expose sensitive information in errors

## Testing

- **Minimum 80% coverage** for new code
- **Test error paths** - Not just happy paths
- Place tests in `tests/unit/`

## Commit Guidelines

```
type(scope): subject

feat: New feature
fix: Bug fix
docs: Documentation
test: Tests
chore: Maintenance
```

## Pull Request Process

1. **Update your branch:**
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Ensure checks pass:**
   ```bash
   npm run build
   npm test
   npm run lint
   npm run typecheck
   ```

3. **Create PR with:**
   - Clear description
   - Related issues
   - Test coverage info

### PR Checklist

- [ ] Code follows style guidelines
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No ESLint errors
- [ ] No TypeScript errors
- [ ] CI passing

## Security

**DO NOT** open public issues for security vulnerabilities.

Report to: security@zk.im

## Questions?

Open an issue for questions or feature requests.
