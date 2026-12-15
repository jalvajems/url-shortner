import { BadRequestException, ValidationError } from '@nestjs/common';

const CONSTRAINT_PRIORITY = [
  'isDefined',
  'isNotEmpty',
  'isString',
  'isEmail',
  'isValidHttpUrl',
  'minLength',
  'maxLength',
  'matches',
];

function pickPrimaryConstraintMessage(constraints: Record<string, string>): string {
  for (const key of CONSTRAINT_PRIORITY) {
    if (constraints[key]) {
      return constraints[key];
    }
  }
  const values = Object.values(constraints);
  return values[values.length - 1] ?? 'Invalid value';
}

export function buildValidationException(validationErrors: ValidationError[] = []): BadRequestException {
  const fieldErrors: Record<string, string> = {};
  const messages: string[] = [];

  const collectErrors = (errors: ValidationError[], parentPath = '') => {
    for (const err of errors) {
      const fieldPath = parentPath ? `${parentPath}.${err.property}` : err.property;
      if (err.constraints && Object.keys(err.constraints).length > 0) {
        const message = pickPrimaryConstraintMessage(err.constraints);
        fieldErrors[fieldPath] = message;
        messages.push(message);
      }
      if (err.children && err.children.length > 0) {
        collectErrors(err.children, fieldPath);
      }
    }
  };

  collectErrors(validationErrors);

  return new BadRequestException({
    message: messages.length > 0 ? messages : ['Validation failed'],
    errors: fieldErrors,
  });
}
