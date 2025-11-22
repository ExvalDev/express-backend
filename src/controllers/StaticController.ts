import { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

import { APP_NAME } from '@/config/env';
import { HttpStatusCode } from '@/types/enums/HttpStatusCode';

class StaticController {
  private static async renderPage(
    res: Response,
    next: NextFunction,
    pageName: string,
  ) {
    try {
      const filePath = path.join(__dirname, '..', 'static', 'pages', pageName);
      const html = await fs.promises.readFile(filePath, 'utf-8');
      const renderedHtml = html.replace(/{{\s*APP_NAME\s*}}/g, APP_NAME);

      return res.status(HttpStatusCode.OK).send(renderedHtml);
    } catch (error) {
      next(error);
      return null;
    }
  }

  static async getLoginPage(req: Request, res: Response, next: NextFunction) {
    try {
      const token = req.headers.cookie?.split('=')[1];
      if (token && token === process.env.BASIC_AUTH_TOKEN) {
        return res.redirect('/admin');
      }

      return await StaticController.renderPage(res, next, 'login.html');
    } catch (error) {
      next(error);
      return null;
    }
  }

  static async getAdminPage(req: Request, res: Response, next: NextFunction) {
    return StaticController.renderPage(res, next, 'index.html');
  }

  static async getResetPasswordPage(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    return StaticController.renderPage(res, next, 'resetPassword.html');
  }

  static async getMagicLinkPage(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    return StaticController.renderPage(res, next, 'verifyMagicLink.html');
  }

  static async getLanguageFile(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { language } = req.params;
      const filePath = path.join(
        __dirname,
        '..',
        'static',
        'lang',
        `${language}.json`,
      );

      const data = await fs.promises.readFile(filePath, 'utf-8');
      const jsonData = JSON.parse(
        data.replace(/{{\s*appName\s*}}/g, APP_NAME),
      );

      return res.status(HttpStatusCode.OK).json(jsonData);
    } catch (error) {
      if (error.code === 'ENOENT') {
        return res
          .status(HttpStatusCode.NOT_FOUND)
          .json({ message: 'Language file not found' });
      }
      next(error);
    }
  }
}

export default StaticController;
