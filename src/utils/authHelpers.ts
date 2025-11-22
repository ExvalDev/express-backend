import jwt, { SignOptions } from 'jsonwebtoken';
import { Op } from 'sequelize';

import logger from '@/config/winston';
import MagicLink from '@/models/MagicLink';
import Profile from '@/models/User';

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET!;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET!;
const PASSWORD_RESET_SECRET = process.env.PASSWORD_RESET_SECRET!;
const ACCESS_TOKEN_LIFE = process.env.ACCESS_TOKEN_LIFE as string;
const REFRESH_TOKEN_LIFE = process.env.REFRESH_TOKEN_LIFE as string;
const PASSWORD_RESET_LIFE = process.env.PASSWORD_RESET_LIFE as string;

/**
 * Generates a signed JWT access token for a profile/session pair.
 *
 * @param {Profile} profile - The authenticated profile for which to issue the token.
 * @param {string} sessionId - The active session identifier.
 * @returns {Promise<string>} Resolves to a signed JWT string.
 */
export const generateAccessToken = async (
  profile: Profile,
  sessionId: string,
) => {
  const access_token = jwt.sign(
    {
      id: profile.id,
      session: sessionId,
      language: profile.language,
    },
    ACCESS_TOKEN_SECRET,
    {
      expiresIn: ACCESS_TOKEN_LIFE,
    } as SignOptions,
  );
  logger.info(`Access token generated for user: ${profile.email}`);
  return access_token;
};

/**
 * Generates a signed JWT refresh token for a profile/session pair.
 *
 * @param {Profile} profile - The authenticated profile for which to issue the token.
 * @param {string} sessionId - The active session identifier.
 * @returns {Promise<string>} Resolves to a signed JWT string used to refresh access tokens.
 */
export const generateRefreshToken = async (
  profile: Profile,
  sessionId: string,
) => {
  const refresh_token = jwt.sign(
    { id: profile.id, session: sessionId },
    REFRESH_TOKEN_SECRET,
    {
      expiresIn: REFRESH_TOKEN_LIFE,
    } as SignOptions,
  );
  logger.info(`Refresh token generated for user: ${profile.email}`);
  return refresh_token;
};

/**
 * Generates a signed password reset token for a profile.
 *
 * @param {Profile} profile - The profile requesting a password reset.
 * @returns {Promise<string>} Resolves to a signed JWT string used for password reset flows.
 */
export const generatePasswordResetToken = async (profile: Profile) => {
  const password_reset_token = jwt.sign(
    { id: profile.id },
    PASSWORD_RESET_SECRET,
    {
      expiresIn: PASSWORD_RESET_LIFE,
    } as SignOptions,
  );
  logger.info(`Password reset token generated for user: ${profile.email}`);
  return password_reset_token;
};

/**
 * Creates a unique magic-link token for authentication by email.
 *
 * @returns {Promise<string>} A newly generated unique 8-character uppercase token.
 */
export async function createMagicLinkToken(): Promise<string> {
  let token: string;
  let magicLink: MagicLink | null;

  // Repeat until a unique code is found
  do {
    token = Math.random().toString(36).substring(2, 10).toUpperCase();
    magicLink = await MagicLink.findOne({ where: { token } });
  } while (magicLink); // Repeat if the code is already in use

  return token;
}

/**
 * Calculates an expiry `Date` from a lifetime string.
 * Supported suffixes: minutes (m), hours (h), days (d).
 *
 * @param {string} lifetime - Lifetime spec (e.g. "15m", "2h", "1d").
 * @returns {Date} The calculated expiration `Date` in the future.
 * @throws {Error} If the lifetime format is invalid.
 */
export function calculateExpiresAt(lifetime: string): Date {
  const timeValue = parseInt(lifetime.slice(0, -1), 10); // Extract number (e.g., 15 from '15m')
  const timeUnit = lifetime.slice(-1); // Extract unit ('m', 'h', 'd')

  const now = new Date(); // Current time
  const expiresAt = new Date(now); // Copy of the current time

  // Calculate expiration based on the unit
  switch (timeUnit) {
    case 'm': // Minutes
      expiresAt.setMinutes(now.getMinutes() + timeValue);
      break;
    case 'h': // Hours
      expiresAt.setHours(now.getHours() + timeValue);
      break;
    case 'd': // Days
      expiresAt.setDate(now.getDate() + timeValue);
      break;
    default:
      throw new Error(
        'Invalid MAGIC_LINK_LIFE format. Use "m" for minutes, "h" for hours, or "d" for days.',
      );
  }

  return expiresAt;
}

export const deleteExpiredMagicLinks = async () => {
  try {
    const now = new Date();
    const result = await MagicLink.destroy({
      where: {
        expiresAt: {
          [Op.lt]: now, // Delete all expired magic links
        },
      },
    });

    logger.info(`${result} expired magic links deleted.`);
  } catch (error) {
    logger.error('Error deleting expired magic links:', error);
  }
};
