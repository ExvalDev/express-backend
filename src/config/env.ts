import path from 'path';
import * as dotenv from 'dotenv';

export const envPath =
  process.env.DOTENV_CONFIG_PATH ?? path.resolve(__dirname, '../../.env');

dotenv.config({ path: envPath });

export const requireEnv = (key: string): string => {
  const value = process.env[key];

  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
};

export const APP_NAME =
  process.env.APP_NAME ?? process.env.NAME ?? 'Backend';
