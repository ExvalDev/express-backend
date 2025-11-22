import express from 'express';

import AuthController from '@/controllers/v1/AuthController';

const authRoutes = express.Router();

authRoutes.post('/login', AuthController.login);
authRoutes.post('/register', AuthController.register);
authRoutes.post('/refresh', AuthController.refresh);
authRoutes.post('/logout', AuthController.logout);
authRoutes.post('/forgotPassword', AuthController.forgotPassword);
authRoutes.post('/resetPassword', AuthController.resetPassword);
authRoutes.post('/magicLink', AuthController.sendMagicLink);
authRoutes.post('/magicLink/verify', AuthController.verifyMagicLink);
authRoutes.get(
  '/magicLink/status/:magicLinkId',
  AuthController.getMagicLinkStatus,
);

export default authRoutes;
