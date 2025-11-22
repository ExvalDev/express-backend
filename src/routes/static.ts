import express from 'express';
import StaticController from '@/controllers/StaticController';
import {
  basicLogin,
  basicLogout,
  isAuthenticated,
} from '@/services/basicAuthService';

const router = express.Router();

router.post('/admin/login', basicLogin);
router.get('/admin/login', StaticController.getLoginPage);
router.get('/admin', isAuthenticated, StaticController.getAdminPage);
router.post('/admin/logout', basicLogout);

router.get('/resetPassword', StaticController.getResetPasswordPage);
router.get('/magicLink', StaticController.getMagicLinkPage);
router.get('/lang/:language', StaticController.getLanguageFile);

export { router as staticRoutes };
