/**
 * Jest Test Setup
 * Global test configuration for post-quantum package
 *
 * Sets up test environment for Node.js with proper timeout and configuration.
 */

// Set test timeout for complex crypto operations
jest.setTimeout(30000);

// Global test utilities
global.console = {
  ...console,
  // Suppress console.log in tests unless DEBUG is set
  log: process.env.DEBUG ? console.log : jest.fn(),
  debug: process.env.DEBUG ? console.debug : jest.fn(),
  info: process.env.DEBUG ? console.info : jest.fn(),
  warn: console.warn,
  error: console.error,
};
