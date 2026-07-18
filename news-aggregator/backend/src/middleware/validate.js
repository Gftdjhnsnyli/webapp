const { AppError } = require('../utils/http');

function validate(schema, part = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      return next(new AppError(400, 'Request validation failed.', 'VALIDATION_ERROR', result.error.issues));
    }
    req[part] = result.data;
    return next();
  };
}

module.exports = validate;
