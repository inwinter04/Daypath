// Jest 配置（后端）
module.exports = {
  testEnvironment: 'node',
  transform: {
    '^.+\\.(t|j)sx?$': ['ts-jest', { tsconfig: 'tsconfig.json', useESM: true }],
  },
  moduleFileExtensions: ['ts', 'js', 'cjs', 'json'],
  roots: ['<rootDir>/src'],
};
