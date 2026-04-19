function notFound(_req, res) {
  res.status(404).json({ error: 'Not Found' });
}

function errorHandler(err, _req, res, _next) {
  const status = err.status || 500;
  // eslint-disable-next-line no-console
  console.error(
    JSON.stringify({
      level: 'error',
      message: err.message || 'Unexpected error occurred',
      name: err.name || 'InternalServerError',
      status,
      stack: err.stack,
      timestamp: new Date().toISOString(),
    })
  );

  res.status(status).json({
    error: err.name || 'InternalServerError',
    message: err.message || 'Unexpected error occurred',
  });
}

module.exports = {
  notFound,
  errorHandler,
};
