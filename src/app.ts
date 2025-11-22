import bodyParser from 'body-parser';
import cors from 'cors';
import './config/sentry';
import express, { Express } from 'express';
import * as Sentry from '@sentry/node';

import '@/config/env';
import { corsOptions } from '@/config/cors';
import { sequelize } from '@/config/sequelize';
import logger from '@/config/winston';
import ErrorHandler from '@/middleware/ErrorHandler';
import { createRoutes } from '@/routes/routes';
import { HttpStatusCode } from '@/types/enums/HttpStatusCode';
import { createAssociations } from '@/utils/associations';
import seedData from '@/utils/seed';

const app: Express = express();
const port = process.env.PORT;

app.use(
  bodyParser.urlencoded({
    extended: true,
  }),
);
app.use(bodyParser.json());
app.use(cors(corsOptions));

// ROUTES
createRoutes(app);

// SEQUELIZE ASSOCIATIONS
createAssociations();

// SENTRY
Sentry.setupExpressErrorHandler(app, {
  shouldHandleError: (error) =>
    Number(error.statusCode) >= HttpStatusCode.METHOD_NOT_ALLOWED,
});

// ERROR HANDLER
app.use(ErrorHandler);

sequelize
  .sync({ force: true, logging: false })
  .then(async () => {
    await seedData();
    app.listen(port);
    logger.warn(`Server running on port ${port}`);
  })
  .catch((error) => logger.error(error.message));
