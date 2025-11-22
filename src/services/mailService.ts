import { Request } from 'express';
import fs from 'fs';
import Handlebars from 'handlebars';
import path from 'path';

import { APP_NAME, requireEnv } from '@/config/env';
import transporter from '@/config/nodemailer';
import logger from '@/config/winston';
import Profile from '@/models/User';
import { checkLanguage } from '@/utils/helpers';

const SENDER = requireEnv('MAIL_USER');
const URL = requireEnv('URL');

class MailService {
  static async sendRegistrationMail(profile: Profile) {
    try {
      const filePath = path.join(
        __dirname,
        '..',
        'static',
        'emails',
        'templates',
        'registrationMailTemplate.html',
      );
      const source = fs.readFileSync(filePath, 'utf8');
      const template = Handlebars.compile(source);
      const replacements = {
        userName: profile.name,
        userEmail: profile.email,
        appName: APP_NAME,
      };
      const htmlToSend = template(replacements);
      await transporter.sendMail({
        from: `"${APP_NAME}" <${SENDER}>`,
        to: profile.email,
        subject: `Thank you for registering with ${APP_NAME}`,
        html: htmlToSend,
      });

      logger.info(`Mail Verification Link sent to: ${profile.email}`);
    } catch (error) {
      logger.error(error.message);
    }
  }

  static async sendResetPasswordMail(
    req: Request,
    profile: Profile,
    token: string,
  ) {
    try {
      const lng = checkLanguage(req.body.language);
      const filePath = path.join(
        __dirname,
        '..',
        'static',
        'emails',
        'templates',
        lng,
        'forgotPasswordMailTemplate.html',
      );
      const source = fs.readFileSync(filePath, 'utf8');
      const template = Handlebars.compile(source);
      const replacements = {
        userName: profile.name,
        resetLink: URL + '/resetPassword?token=' + token,
        appName: APP_NAME,
      };
      const htmlToSend = template(replacements);
      await transporter
        .sendMail({
          from: `"${APP_NAME}" <${SENDER}>`,
          to: profile.email,
          subject: 'Reset Password',
          html: htmlToSend,
        })
        .then(() => {
          logger.info(`Password Reset Link sent to: ${profile.email}`);
        })
        .catch((error) => {
          logger.error(error.message);
        });
    } catch (error) {
      logger.error(error.message);
    }
  }

  static async sendMagicLinkNewUserMail(
    req: Request,
    email: string,
    token: string,
  ) {
    try {
      const lng = checkLanguage(req.body.language);
      const filePath = path.join(
        __dirname,
        '..',
        'static',
        'emails',
        'templates',
        lng,
        'magicLinkNewUserMailTemplate.html',
      );
      const source = fs.readFileSync(filePath, 'utf8');
      const template = Handlebars.compile(source);
      const replacements = {
        userEmail: email,
        magicLink: URL + '/magicLink?token=' + token,
        appName: APP_NAME,
      };
      const htmlToSend = template(replacements);
      await transporter.sendMail({
        from: `"${APP_NAME}" <${SENDER}>`,
        to: email,
        subject: req.t('MAIL.SUBJECT_REGISTER', { lng, appName: APP_NAME }),
        html: htmlToSend,
      });

      logger.info(`Magic Link sent to: ${email}`);
    } catch (error) {
      logger.error(error.message);
    }
  }

  static async sendMagicLinkMail(
    req: Request,
    profile: Profile,
    token: string,
  ) {
    try {
      const lng = checkLanguage(req.body.language);
      const filePath = path.join(
        __dirname,
        '..',
        'static',
        'emails',
        'templates',
        lng,
        'magicLinkMailTemplate.html',
      );
      const source = fs.readFileSync(filePath, 'utf8');
      const template = Handlebars.compile(source);
      const replacements = {
        magicLink: URL + '/magicLink?token=' + token,
        appName: APP_NAME,
      };
      const htmlToSend = template(replacements);
      await transporter.sendMail({
        from: `"${APP_NAME}" <${SENDER}>`,
        to: profile.email,
        subject: req.t('MAIL.SUBJECT_LOGIN', { lng, appName: APP_NAME }),
        html: htmlToSend,
      });

      logger.info(`Magic Link sent to: ${profile.email}`);
    } catch (error) {
      logger.error(error.message);
    }
  }
}

export default MailService;
