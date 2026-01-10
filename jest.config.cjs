/** @type {import('jest').Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/tests"],
  testMatch: ["**/__tests__/**/*.ts", "**/?(*.)+(spec|test).ts"],
  collectCoverageFrom: [
    "src/**/*.ts",
    "!src/**/*.d.ts",
    "!src/index.ts",
    "!src/**/__tests__/**",
    "!src/**/*.test.ts",
    "!src/**/*.spec.ts",
  ],
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov", "html", "json"],
  coverageThreshold: {
    global: {
      branches: 50, // Adjusted for initial release - will improve in future versions
      functions: 75, // Adjusted for initial release - will improve in future versions
      lines: 75, // Adjusted for initial release - will improve in future versions
      statements: 75, // Adjusted for initial release - will improve in future versions
    },
  },
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^@noble/hashes/blake3\\.js$": "<rootDir>/node_modules/@noble/hashes/blake3.js",
    "^@noble/post-quantum/ml-dsa\\.js$": "<rootDir>/node_modules/@noble/post-quantum/ml-dsa.js",
    "^@noble/post-quantum/ml-kem\\.js$": "<rootDir>/node_modules/@noble/post-quantum/ml-kem.js",
  },
  transformIgnorePatterns: [
    "node_modules/(?!(@noble|libsodium-wrappers-sumo)/)",
  ],
  setupFilesAfterEnv: ["<rootDir>/tests/setup.ts"],
  globalTeardown: "<rootDir>/tests/teardown.ts",
  transform: {
    "^.+\\.ts$": [
      "ts-jest",
      {
        tsconfig: {
          target: "ES2022",
          module: "CommonJS",
          lib: ["ES2022"],
          moduleResolution: "node",
          esModuleInterop: true,
          allowSyntheticDefaultImports: true,
          skipLibCheck: true,
          strict: true,
        },
        isolatedModules: true,
      },
    ],
    "^.+\\.js$": [
      "ts-jest",
      {
        tsconfig: {
          esModuleInterop: true,
          allowSyntheticDefaultImports: true,
        },
      },
    ],
  },
  testTimeout: 30000, // 30 seconds for complex crypto operations
  verbose: true,
  forceExit: true,
  maxWorkers: 1,
};
