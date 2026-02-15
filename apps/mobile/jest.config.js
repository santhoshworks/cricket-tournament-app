module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/e2e/setup.ts'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)',
  ],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    'app/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.test.{ts,tsx}',
    '!src/**/__tests__/**',
    '!**/node_modules/**',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@cricket/shared-types$': '<rootDir>/../../packages/shared-types/src',
  },
  testMatch: ['**/__tests__/**/*.test.{ts,tsx}', '**/e2e/**/*.test.{ts,tsx}'],
};
