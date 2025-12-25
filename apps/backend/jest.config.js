/**
 * SocialGym V15 - Jest Configuration
 * Test runner configuration for backend unit and integration tests
 */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/*.spec.ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  coverageDirectory: '../coverage',
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.spec.ts',
    '!src/main.ts',
  ],
  // Increase timeout for DB operations
  testTimeout: 10000,
  // Clear mocks between tests
  clearMocks: true,
  // Verbose output for debugging
  verbose: true,
};
