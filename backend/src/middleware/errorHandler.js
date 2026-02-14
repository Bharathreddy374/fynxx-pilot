const AppError = require("../utils/AppError");

function errorHandler(err, _req, res, _next) {
  // Multer file size error
  if (err.code === "LIMIT_FILE_SIZE") {
    err = new AppError("File size exceeds 5MB limit", 400);
  }

  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : "Internal server error";

  if (statusCode === 500) {
    console.error("UNHANDLED ERROR:", err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.details && { details: err.details }),
    ...(process.env.NODE_ENV === "development" && !err.isOperational && { stack: err.stack }),
  });
}

module.exports = errorHandler;
