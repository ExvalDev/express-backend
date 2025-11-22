import { ForeignKeyConstraintError, ValidationError } from 'sequelize';

import { HttpStatusCode } from '../types/enums/HttpStatusCode';

class BaseError extends Error {
  public readonly name: string;
  public readonly httpCode: HttpStatusCode;
  public readonly validationErrors?: string[];

  constructor(
    name: string,
    httpCode: HttpStatusCode,
    message: string,
    validationErrors?: string[],
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);

    this.name = name;
    this.httpCode = httpCode;
    this.validationErrors = validationErrors;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this);
    }
  }
}

const formatValidationErrors = (error: ValidationError): string[] => {
  const validationErrors = error.errors ?? [];

  return validationErrors.map((validationError) => {
    switch (validationError.validatorKey) {
      case 'not_unique':
        return `The ${validationError.path} is already in use`;
      case 'is_null':
        return `Required field ${validationError.path} is missing`;
      default:
        return (
          validationError.message ||
          `Validation error on field ${validationError.path}`
        );
    }
  });
};

const derive400Message = (
  description: string,
  error?: Error,
): { message: string; validationErrors?: string[] } => {
  if (error instanceof ValidationError) {
    const validationErrors = formatValidationErrors(error);
    if (validationErrors.length > 0) {
      return { message: 'Validation Errors', validationErrors };
    }
  }

  if (error instanceof ForeignKeyConstraintError) {
    // Sequelize's ForeignKeyConstraintError.fields can be an object mapping field names to values
    // or undefined; convert to an array of keys to safely extract the first field name.
    const fields = error.fields ? Object.keys(error.fields) : [];
    const [field] = fields;
    const missingField = field ?? 'related record';

    return { message: `This ${missingField} does not exist!` };
  }

  return { message: description };
};

export class HTTP400Error extends BaseError {
  constructor(description: string = 'BAD REQUEST', error?: Error) {
    const { message, validationErrors } = derive400Message(description, error);

    super('BAD REQUEST', HttpStatusCode.BAD_REQUEST, message, validationErrors);
  }
}

type HttpErrorClass = new (description?: string) => BaseError;

const createHttpErrorClass = (
  name: string,
  httpCode: HttpStatusCode,
): HttpErrorClass =>
  class extends BaseError {
    constructor(description: string = name) {
      super(name, httpCode, description);
    }
  };

export const HTTP401Error = createHttpErrorClass(
  'UNAUTHORIZED',
  HttpStatusCode.UNAUTHORIZED,
);

export const HTTP403Error = createHttpErrorClass(
  'FORBIDDEN',
  HttpStatusCode.FORBIDDEN,
);

export const HTTP404Error = createHttpErrorClass(
  'NOT FOUND',
  HttpStatusCode.NOT_FOUND,
);

export const HTTP409Error = createHttpErrorClass(
  'CONFLICT',
  HttpStatusCode.CONFLICT,
);

export const HTTP500Error = createHttpErrorClass(
  'INTERNAL SERVER ERROR',
  HttpStatusCode.INTERNAL_SERVER,
);
