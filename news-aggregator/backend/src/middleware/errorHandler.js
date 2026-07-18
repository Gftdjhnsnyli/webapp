const { ZodError } = require('zod');
const { AppError } = require('../utils/http');

function notFound(req, res) {
  res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Route not found.' } });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const statusCode = error instanceof ZodError ? 400 : error.statusCode || 500;
  const payload = {
    code: error instanceof ZodError ? 'VALIDATION_ERROR' : error.code || 'INTERNAL_ERROR',
    message: statusCode >= 500 ? 'An unexpected server error occurred.' : error.message,
  };
  if (error instanceof AppError && error.details) payload.details = error.details;

  if (statusCode >= 500) console.error(error);
  return res.status(statusCode).json({ success: false, error: payload });
}

module.exports = { errorHandler, notFound };
