import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

import logger from '@/config/winston';
import AuthToken from '@/models/AuthToken';
import MagicLink from '@/models/MagicLink';
import User from '@/models/User';
import MailService from '@/services/mailService';
import TokenResponse from '@/types/classes/TokenResponse';
import { HttpStatusCode } from '@/types/enums/HttpStatusCode';
import { Language } from '@/types/enums/Language';
import JWTPayload from '@/types/interfaces/JWTPayload';
import {
  calculateExpiresAt,
  createMagicLinkToken,
  generateAccessToken,
  generatePasswordResetToken,
  generateRefreshToken,
} from '@/utils/authHelpers';
import {
  HTTP400Error,
  HTTP401Error,
  HTTP403Error,
  HTTP404Error,
  HTTP409Error,
} from '@/utils/error';
import { checkLanguage } from '@/utils/helpers';

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
const PASSWORD_RESET_SECRET = process.env.PASSWORD_RESET_SECRET;

const MAGIC_LINK_LIFE = process.env.MAGIC_LINK_LIFE;

class AuthController {
  /**
   * @swagger
   * /api/auth/register:
   *   post:
   *     summary: Register a new user
   *     tags: [Auth]
   *     security: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/User'
   *     responses:
   *       200:
   *         description: User logged in successfully.
   *         content:
   *            application/json:
   *              schema:
   *                type: object
   *                properties:
   *                  message:
   *                    type: string
   *                  access_token:
   *                    type: string
   *                  access_token_expires:
   *                    type: string
   *                  refresh_token:
   *                    type: string
   *                  refresh_token_expires:
   *                    type: string
   *       400:
   *         description: Bad request.
   */
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, email, password, language } = req.body;

      const userExists = await User.findOne({ where: { email } });
      if (userExists) {
        throw new HTTP409Error('PROFILE.EMAIL_ALREADY_IN_USE');
      }

      if (!password) {
        throw new HTTP400Error('AUTHENTICATION.PASSWORD_RRQUIRED');
      }
      const hashedPassword = await bcrypt.hash(password, 10);

      return await User.create({
        name,
        email,
        password: hashedPassword,
        language,
      })
        .then(async (user) => {
          logger.info(`User created: ${user.email}`);
          MailService.sendRegistrationMail(user);
          const sessionId = uuidv4();
          const access_token = await generateAccessToken(user, sessionId);
          const refresh_token = await generateRefreshToken(user, sessionId);

          AuthToken.create({
            sessionId,
            access_token,
            refresh_token: crypto
              .createHmac('sha256', REFRESH_TOKEN_SECRET)
              .update(refresh_token)
              .digest('hex'),
            userId: user.id,
          });

          return res.status(HttpStatusCode.OK).json(
            new TokenResponse(
              req.t('AUTHENTICATION.LOGIN_SUCCESS', {
                lng: user.language,
              }),
              access_token,
              refresh_token,
            ),
          );
        })
        .catch((error) => {
          throw new HTTP400Error('BAD REQUEST', error);
        });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/auth/login:
   *   post:
   *     summary: Log in a user
   *     tags: [Auth]
   *     security: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - email
   *               - password
   *             properties:
   *               email:
   *                 type: string
   *               password:
   *                 type: string
   *     responses:
   *       200:
   *         description: User logged in successfully.
   *         content:
   *            application/json:
   *              schema:
   *                type: object
   *                properties:
   *                  message:
   *                    type: string
   *                  access_token:
   *                    type: string
   *                  access_token_expires:
   *                    type: string
   *                  refresh_token:
   *                    type: string
   *                  refresh_token_expires:
   *                    type: string
   *       400:
   *         description: Bad request.
   */
  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        throw new HTTP400Error('AUTHENTICATION.EMAIL_AND_PASSWORD_REQUIRED');
      }
      const user = await User.findOne({ where: { email } });
      if (!user) {
        throw new HTTP404Error('AUTHENTICATION.FAILED_PROFILE_NOT_FOUND');
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new HTTP401Error('AUTHENTICATION.FAILED_WRONG_PASSWORD');
      }

      const sessionId = uuidv4();
      const access_token = await generateAccessToken(user, sessionId);
      const refresh_token = await generateRefreshToken(user, sessionId);

      await AuthToken.create({
        sessionId,
        access_token,
        refresh_token: crypto
          .createHmac('sha256', REFRESH_TOKEN_SECRET)
          .update(refresh_token)
          .digest('hex'),
        userId: user.id,
      });

      return res
        .status(HttpStatusCode.OK)
        .json(
          new TokenResponse(
            req.t('AUTHENTICATION.LOGIN_SUCCESS', { lng: user.language }),
            access_token,
            refresh_token,
          ),
        );
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/auth/refresh:
   *   post:
   *     summary: Refresh the access token
   *     tags: [Auth]
   *     security: []
   *     description: This endpoint is used to refresh the access token using a valid refresh token. The refresh token should be sent in the request body.
   *     requestBody:
   *      required: true
   *      content:
   *        application/json:
   *        schema:
   *          type: object
   *          required:
   *            - refresh_token
   *     responses:
   *       200:
   *         description: Successfully refreshed the access token.
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                  message:
   *                    type: string
   *                  access_token:
   *                    type: string
   *                  access_token_expires:
   *                    type: string
   *                  refresh_token:
   *                    type: string
   *                  refresh_token_expires:
   *                    type: string
   *                    description: The new refresh token (if rotating refresh tokens is enabled).
   *       400:
   *         description: Bad request. Possible reasons include missing refresh token in the request body.
   *       401:
   *         description: Unauthorized. The refresh token is invalid or expired.
   *       500:
   *         description: Server error. Something went wrong on the server.
   */
  static async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const { refresh_token } = req.body;
      if (!refresh_token) {
        throw new HTTP400Error('AUTHENTICATION.REFRESH_TOKEN_REQUIRED');
      }

      jwt.verify(refresh_token, REFRESH_TOKEN_SECRET, async (err, decoded) => {
        if (err) {
          return next(new HTTP403Error('AUTHENTICATION.REFRESH_TOKEN_INVALID'));
        }

        if (typeof decoded === 'string') {
          throw new HTTP403Error('AUTHENTICATION.REFRESH_TOKEN_INVALID');
        }

        const user = await User.findByPk(decoded.id);
        if (!user) {
          return next(new HTTP404Error('PROFILE.NOT_FOUND'));
        }

        const sessionId = decoded.session;
        const token = await AuthToken.findOne({
          where: {
            sessionId,
            userId: decoded.id,
          },
        });
        if (!token) {
          return next(new HTTP404Error('AUTHENTICATION.SESSION_NOT_FOUND'));
        }

        const newAccessToken = await generateAccessToken(user, sessionId);
        const newRefreshToken = await generateRefreshToken(user, sessionId);
        token.access_token = newAccessToken;
        token.refresh_token = crypto
          .createHmac('sha256', REFRESH_TOKEN_SECRET)
          .update(refresh_token)
          .digest('hex');

        await token.save();

        res.json(
          new TokenResponse(
            `${req.t('AUTHENTICATION.TOKEN_REFRESHED', { lng: user.language })}: ${
              user.id
            }`,
            newAccessToken,
            newRefreshToken,
          ),
        );
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/auth/logout:
   *   get:
   *     summary: Log out a user
   *     tags: [Auth]
   *     security: []
   *     description: This endpoint is used to log out a user by invalidating the current access token. The access token should be provided in the Authorization header.
   *     parameters:
   *     - in: header
   *       name: x-device-id
   *       required: true
   *       schema:
   *       type: string
   *     responses:
   *       200:
   *         description: Successfully logged out. The session associated with the access token has been invalidated.
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: Successfully logged out
   *       401:
   *         description: Unauthorized. Possible reasons include no access token provided, or the provided access token is invalid or expired.
   *       404:
   *         description: Session not found. Indicates that the session associated with the provided token could not be found.
   *       500:
   *         description: Server error. Something went wrong on the server.
   */
  static async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new HTTP401Error('AUTHENTICATION.NO_ACCESS_TOKEN');
      }
      const accessToken = authHeader.split(' ')[1];

      jwt.verify(accessToken, ACCESS_TOKEN_SECRET, async (err, decoded) => {
        if (err) {
          throw new HTTP401Error('AUTHENTICATION.TOKEN_INVALID');
        }

        if (typeof decoded === 'string') {
          throw new HTTP401Error('AUTHENTICATION.TOKEN_INVALID');
        }

        try {
          const token = await AuthToken.findOne({
            where: {
              userId: decoded.id,
              sessionId: decoded.session,
            },
          });
          if (!token) {
            throw new HTTP404Error('AUTHENTICATION.SESSION_NOT_FOUND');
          }
          await token.destroy();

          const user = await User.findByPk(decoded.id);
          if (!user) {
            return next(new HTTP404Error('PROFILE.NOT_FOUND'));
          }
          return res.status(HttpStatusCode.OK).json({
            message: req.t('AUTHENTICATION.LOGOUT_SUCCESS', {
              lng: user.language,
            }),
          });
        } catch (error) {
          next(error);
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/auth/forgotPassword:
   *   post:
   *     summary: Request a password reset
   *     tags: [Auth]
   *     security: []
   *     description: This endpoint is used to request a password reset. The user will receive an email with a link to reset their password.
   *     requestBody:
   *      required: true
   *      content:
   *        application/json:
   *        schema:
   *          type: object
   *          required:
   *            - email
   *     responses:
   *       200:
   *         description: Password reset link sent to email
   *       400:
   *         description: Bad request. Possible reasons include missing email in the request body.
   *       404:
   *         description: User not found. Indicates that the user with the provided email does not exist.
   *       500:
   *         description: Server error. Something went wrong on the server.
   */
  static async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      if (!email) {
        throw new HTTP400Error('AUTHENTICATION.EMAIL_REQUIRED');
      }

      const user = await User.findOne({ where: { email } });
      if (!user) {
        throw new HTTP404Error('PROFILE.NOT_FOUND');
      }
      const passwordResetToken = await generatePasswordResetToken(user);
      user.update({
        passwordResetToken: crypto
          .createHmac('sha256', PASSWORD_RESET_SECRET)
          .update(passwordResetToken)
          .digest('hex'),
      });
      MailService.sendResetPasswordMail(req, user, passwordResetToken);
      return res.status(HttpStatusCode.OK).json({
        message: req.t('AUTHENTICATION.RESET_LINK_SENT', {
          lng: user.language,
        }),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/auth/resetPassword:
   *   post:
   *     summary: Reset a user's password
   *     tags: [Auth]
   *     security: []
   *     description: This endpoint is used to reset a user's password. The user must provide a valid password reset token in the query string and a new password in the request body.
   *     parameters:
   *     - in: query
   *       name: token
   *     requestBody:
   *       required: true
   *       content:
   *        application/json:
   *          schema:
   *            type: object
   *            required:
   *              - password
   *            properties:
   *              password:
   *                type: string
   *     responses:
   *       200:
   *         description: Password reset link sent to email
   *       400:
   *         description: Bad request. Possible reasons include missing password in the request body.
   *       401:
   *         description: Unauthorized. Indicates that the provided token is invalid or expired.
   *       404:
   *         description: User not found. Indicates that the user with the provided email does not exist.
   *       500:
   *         description: Server error. Something went wrong on the server.
   */
  static async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { token } = req.query;
      const { password } = req.body;

      if (!token || typeof token !== 'string') {
        throw new HTTP400Error('AUTHENTICATION.TOKEN_REQUIRED');
      }
      if (!password) {
        throw new HTTP400Error('AUTHENTICATION.PASSWORD_RRQUIRED');
      }

      jwt.verify(
        token,
        PASSWORD_RESET_SECRET,
        async (err, decoded: JWTPayload) => {
          if (err) {
            throw new HTTP401Error('AUTHENTICATION.TOKEN_INVALID');
          }

          const user = await User.findByPk(decoded.id);
          if (!user) {
            throw new HTTP404Error('PROFILE.NOT_FOUND');
          }
          const hashedToken = crypto
            .createHmac('sha256', PASSWORD_RESET_SECRET)
            .update(token)
            .digest('hex');
          const tokenIsValid = hashedToken === user.passwordResetToken;

          if (!tokenIsValid) {
            throw new HTTP401Error('AUTHENTICATION.TOKEN_MISMATCH');
          }

          const hashedPassword = await bcrypt.hash(password, 10);

          await user
            .update({
              password: hashedPassword,
            })
            .then(async (response) => {
              logger.info(`User password reset: ${user.email}`);
              response.update({ passwordResetToken: null });
              return res.status(HttpStatusCode.OK).json({
                message: req.t('AUTHENTICATION.PASSWORD_RESET_SUCCESS', {
                  lng: user.language,
                }),
              });
            })
            .catch((error) => {
              next(error);
            });
        },
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/auth/magicLink:
   *   post:
   *     summary: Send a magic link to a email
   *     tags: [Auth]
   *     security: []
   *     description: This endpoint is used to send a magic link to an email address. The user will receive an email with a link to verify their email address.
   *     requestBody:
   *      required: true
   *      content:
   *        application/json:
   *          schema:
   *            type: object
   *            required:
   *              - email
   *            properties:
   *              email:
   *                type: string
   *     responses:
   *       200:
   *         description: Magic link created successfully. The user will receive an email with a link to verify their email address.
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: Magic link created successfully. The user will receive an email with a link to verify their email address.
   *                 magicLinkId:
   *                   type: string
   *                   example: 1234
   *       400:
   *         description: Bad request. Possible reasons include missing email in the request body.
   *       500:
   *         description: Server error. Something went wrong on the server
   */
  static async sendMagicLink(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, language } = req.body;
      const lng = checkLanguage(language);
      const token = await createMagicLinkToken();
      const expiresAt = calculateExpiresAt(MAGIC_LINK_LIFE);
      const user = await User.findOne({ where: { email } });
      let magicLink: MagicLink;
      if (!user) {
        magicLink = await MagicLink.create({
          token,
          email,
          verified: false,
          expiresAt,
        });
        await MailService.sendMagicLinkNewUserMail(req, email, token);
      } else {
        magicLink = await MagicLink.create({
          token,
          verified: false,
          userId: user.id,
          email,
          expiresAt,
        });
        await MailService.sendMagicLinkMail(req, user, token);
      }
      return res.status(HttpStatusCode.OK).json({
        message: req.t('AUTHENTICATION.MAGICLINK_CREATED', { lng }),
        magicLinkId: magicLink.id,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/auth/magicLink/verify:
   *   post:
   *     summary: Verify a magic link
   *     tags: [Auth]
   *     security: []
   *     description: This endpoint is used to verify a magic link. The user will receive an email with a link to verify their email address.
   *     requestBody:
   *      required: true
   *      content:
   *        application/json:
   *          schema:
   *            type: object
   *            required:
   *              - token
   *            properties:
   *              token:
   *                type: string
   *     responses:
   *       200:
   *         description: Magic link verified successfully. The user is now logged in.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/User'
   *       400:
   *         description: Bad request. Possible reasons include missing token in the request body.
   *       500:
   *         description: Server error. Something went wrong on the server
   */
  static async verifyMagicLink(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { token } = req.body;
      if (!token) {
        throw new HTTP400Error('AUTHENTICATION.TOKEN_REQUIRED');
      }
      const magicLink = await MagicLink.findOne({
        where: { token },
      });

      if (
        !magicLink ||
        magicLink.verified ||
        magicLink.expiresAt < new Date()
      ) {
        throw new Error('AUTHENTICATION.MAGIK_LINK_EXPIRED');
      }

      magicLink.verified = true;
      await magicLink.save();

      let user = await User.findByPk(magicLink.userId);
      if (!user) {
        user = await User.create({
          email: magicLink.email,
          language: Language.EN,
        });
        magicLink.userId = user.id;
        await magicLink.save();
      }
      return res.status(HttpStatusCode.OK).json(user);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/auth/magicLink/status/{magicLinkId}:
   *   get:
   *     summary: Get the status of a magic link
   *     tags: [Auth]
   *     security: []
   *     description: This endpoint is used to get the status of a magic link. The status can be used to determine if the magic link is confirmed and not expired.
   *     parameters:
   *     - in: path
   *       name: magicLinkId
   *       required: true
   *       schema:
   *         type: string
   *     responses:
   *       200:
   *         description: Magic link is valid and not expired.
   *       400:
   *         description: Bad request. Possible reasons include missing magicLinkId in the request path.
   *       404:
   *         description: Magic link not found or expired.
   *       500:
   *         description: Server error. Something went wrong on the server
   */
  static async getMagicLinkStatus(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    const { magicLinkId } = req.params;
    if (!magicLinkId) {
      throw new HTTP400Error('AUTHENTICATION.MAGIC_LINK_ID_REQUIRED');
    }
    const magicLink = await MagicLink.findByPk(magicLinkId);
    if (!magicLink || magicLink.expiresAt < new Date()) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        message: req.t('AUTHENTICATION.MAGIK_LINK_EXPIRED', {
          lng: Language.EN,
        }),
      });
    }

    if (magicLink.verified) {
      const user = await User.findByPk(magicLink.userId);
      if (!user) {
        return res
          .status(HttpStatusCode.NOT_FOUND)
          .json({ message: 'PROFILE.NOT_FOUND' });
      }

      const sessionId = uuidv4();
      const access_token = await generateAccessToken(user, sessionId);
      const refresh_token = await generateRefreshToken(user, sessionId);

      AuthToken.create({
        sessionId,
        access_token,
        refresh_token: crypto
          .createHmac('sha256', REFRESH_TOKEN_SECRET)
          .update(refresh_token)
          .digest('hex'),
        userId: user.id,
      });

      return res.status(HttpStatusCode.OK).json({
        ...new TokenResponse(
          req.t('AUTHENTICATION.LOGIN_SUCCESS', { lng: user.language }),
          access_token,
          refresh_token,
        ),
        isNewUser: !user.name,
      });
    } else {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        message: req.t('AUTHENTICATION.MAGIC_LINK_NOT_VERIFIED', {
          lng: Language.EN,
        }),
        isNewUser: !magicLink.userId,
      });
    }
  }
}

export default AuthController;
