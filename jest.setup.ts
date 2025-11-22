import { sequelize } from './src/config/sequelize';

jest.mock('@sentry/node', () => ({
  init: jest.fn(),
  captureException: jest.fn(),
  Handlers: {
    errorHandler: jest.fn(() => (req, res, next) => next()), // Mock middleware
  },
  Integrations: {
    Http: jest.fn(),
  },
}));

afterAll(async () => {
  await sequelize.close();
});
