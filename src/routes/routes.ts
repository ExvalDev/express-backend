import express, { Express } from 'express';
import middleware from 'i18next-http-middleware';
import swaggerUi from 'swagger-ui-express';

import i18next from '@/config/i18n';
import monitor from '@/config/monitor';
import { config } from '@/config/swagger';
import setLanguage from '@/middleware/SetLanguage';
import verifyToken from '@/middleware/VerifyToken';
import authRoutes from '@/routes/auth';
import { staticRoutes } from '@/routes/static';
import { v1Routes } from '@/routes/v1/v1Routes';
import { isAuthenticated } from '@/services/basicAuthService';

export const createRoutes = (app: Express) => {
  // STATIC
  app.use(
    express.static('public', {
      dotfiles: 'allow',
    }),
  );

  // PAGES
  app.use(staticRoutes);

  // SWAGGER
  app.use(
    '/api-docs',
    isAuthenticated,
    swaggerUi.serve,
    swaggerUi.setup(config),
  );

  // MONITORING
  app.use(monitor);

  app.use(middleware.handle(i18next));

  // AUTH
  app.use('/api/auth', authRoutes);

  // VERIFY TOKEN
  app.use(verifyToken);

  // SET LANGUAGE
  app.use(setLanguage);

  app.use('/api/v1', v1Routes);
};
