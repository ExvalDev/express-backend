import { NextFunction, Request, Response } from 'express';
import * as Sentry from '@sentry/node';
import { ValidationErrorItem } from 'sequelize';

import logger from '@/config/winston';
import { Language } from '@/types/enums/Language';
import Error from '@/types/interfaces/Error';
import { HttpStatusCode } from '@/types/enums/HttpStatusCode';

const ErrorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let validationErrors = '';
  const hasHandledValidationErrors =
    error['validationErrors'] && error['validationErrors'].length > 0;
  if (hasHandledValidationErrors) {
    validationErrors = error['validationErrors']
      .map((validationError: string) => validationError)
      .join(', ');
  }
  const hasUnhandledValidationErrors =
    error['errors'] && error['errors'].length > 0;

  if (hasUnhandledValidationErrors) {
    validationErrors = error['errors']
      .map((validationError: ValidationErrorItem) => validationError.message)
      .join(', ');
  }

  Sentry.logger.error(`Error: ${error}`);

  logger.error(
    hasUnhandledValidationErrors
      ? validationErrors
      : req.t(error.message, { lng: Language.EN }),
  );

  const response = {
    name: error.name,
    httpCode: error.httpCode || 500,
    message: req.t(error.message),
  };

  if (hasHandledValidationErrors || hasUnhandledValidationErrors) {
    response['errors'] = validationErrors;
  }

  return res
    .status(error.httpCode || HttpStatusCode.INTERNAL_SERVER)
    .json(response);
};

export default ErrorHandler;
