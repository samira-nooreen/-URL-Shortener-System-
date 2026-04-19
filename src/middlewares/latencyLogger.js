function latencyLogger(req, res, next) {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    // Keep logs structured enough for ingestion by common log pipelines.
    // eslint-disable-next-line no-console
    console.log(
      JSON.stringify({
        level: 'info',
        message: 'request_completed',
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        latencyMs: Number(durationMs.toFixed(2)),
        ip: req.ip,
        timestamp: new Date().toISOString(),
      })
    );
  });

  next();
}

module.exports = latencyLogger;
