// Shared HTTP error class and centralized Express error/404 handlers.

export class AppError extends Error {
  constructor(status, code, message, { fields = {}, details = null } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
    this.details = details;
  }
}

export function validationError(fields, message = 'Dữ liệu chưa hợp lệ') {
  return new AppError(400, 'VALIDATION', message, { fields });
}

export function notFoundHandler(_req, res) {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Không tìm thấy đường dẫn này',
      fields: {},
      details: null,
    },
  });
}

export function errorHandler(err, _req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof AppError) {
    res.status(err.status).json({
      error: {
        code: err.code,
        message: err.message,
        fields: err.fields ?? {},
        details: err.details ?? null,
      },
    });
    return;
  }

  // Body-parser JSON syntax error or malformed payload.
  if (err?.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    res.status(400).json({
      error: {
        code: 'VALIDATION',
        message: 'Dữ liệu JSON không hợp lệ',
        fields: {},
        details: null,
      },
    });
    return;
  }

  console.error(err?.message || 'Unexpected error');
  res.status(500).json({
    error: {
      code: 'SERVER_ERROR',
      message: 'Máy chủ đang gặp sự cố, vui lòng thử lại.',
      fields: {},
      details: null,
    },
  });
}
