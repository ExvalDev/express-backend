import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

import AuthToken from '@/models/AuthToken';
import Profile from '@/models/User';
import { HTTP401Error } from '@/utils/error';

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;

const verifyToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new HTTP401Error('Unauthorized: No token provided');
    }

    const access_token = authHeader.split(' ')[1];

    await jwt.verify(
      access_token,
      ACCESS_TOKEN_SECRET,
      async (err, decoded) => {
        if (err) {
          throw new HTTP401Error('Unauthorized: Invalid token!');
        }

        if (typeof decoded === 'string') {
          throw new HTTP401Error('Unauthorized: Invalid token payload');
        }

        try {
          const token = await AuthToken.findOne({
            where: {
              userId: decoded.id,
              sessionId: decoded.session,
            },
          });
          if (!token) {
            throw new HTTP401Error(
              'Unauthorized: No token found for profile with the session: ' +
                decoded.session,
            );
          }
          const tokenIsValid = token.access_token === access_token;

          if (!tokenIsValid) {
            throw new HTTP401Error('Unauthorized: Token mismatch');
          }
          const profile = await Profile.findByPk(decoded.id);
          if (!profile) {
            throw new HTTP401Error('Unauthorized: Profile not found');
          }

          req.body = req.body || {};
          req.body.profile = {
            id: profile.id,
            email: profile.email,
            name: profile.name,
            language: profile.language,
          };
        } catch (error) {
          next(error);
        }
        next();
      },
    );
  } catch (error) {
    next(error);
  }
};

export default verifyToken;
