export class AppError extends Error {
  constructor(statusCode, code, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.originalUrl} not found` } });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let statusCode = err.statusCode ?? 500;
  let code = err.code ?? 'INTERNAL_SERVER_ERROR';

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    code = 'INVALID_REQUEST';
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error(`[${code}] ${err.message}`);
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message: err.message,
      ...(err.details ? { details: err.details } : {})
    }
  });
}
