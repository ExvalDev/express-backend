import { Sequelize, Dialect } from 'sequelize';

import { requireEnv } from '@/config/env';
import logger from '@/config/winston';

const DB_NAME = requireEnv('DB_NAME');
const DB_USER = requireEnv('DB_USER');
const DB_HOST = requireEnv('DB_HOST');
const DB_DRIVER = requireEnv('DB_DRIVER') as Dialect;
const DB_PASSWORD = process.env.DB_PASSWORD;

export const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  dialect: DB_DRIVER,
  host: DB_HOST,
  logging: false,
});

const testConnection = async () => {
  try {
    await sequelize.authenticate();
    logger.info('Connection has been established successfully.');
  } catch (error) {
    logger.error('Unable to connect to the database:', error);
  }
};

testConnection();
