export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  console.error(err);
  // Convert Mongoose validation failures into client errors; hide internal errors from clients.
  const status = err.status || (err.name === 'ValidationError' ? 400 : 500);
  res.status(status).json({
    message: status === 500 ? 'Internal server error' : err.message,
  });
}