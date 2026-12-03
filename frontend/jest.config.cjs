module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
  setupFilesAfterEnv: ['<rootDir>/test/setup.js'],
  moduleNameMapper: {
    '^.*api/client\\.js$': '<rootDir>/test/mocks/apiClient.js',
    '\\.(css)$': '<rootDir>/test/mocks/styleMock.js',
  },
  clearMocks: true,
}
