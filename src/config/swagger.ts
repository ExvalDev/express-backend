import swaggerJsdoc from 'swagger-jsdoc';

import { APP_NAME, requireEnv } from '@/config/env';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: `${APP_NAME} API`,
      version: '0.0.1',
      description: `This is the ${APP_NAME} API documented with Swagger`,
      license: {
        name: 'MIT',
        url: 'https://spdx.org/licenses/MIT.html',
      },
      contact: {
        name: `${APP_NAME} Support`,
        email: 'backend@mail.de',
      },
    },
    servers: [
      {
        url: requireEnv('URL'),
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        BearerAuth: [],
      },
    ],
  },
  apis: ['**/*.ts'],
};

export const config = swaggerJsdoc(options);
