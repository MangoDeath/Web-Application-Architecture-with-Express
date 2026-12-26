function logger(req, res, next) {
  const start = Date.now();
  const requestId = req.id.slice(0, 8);

  // The response status is final when the finish event runs.
  res.on('finish', () => {
    const timestamp = new Date().toISOString();
    const duration = Date.now() - start;
    console.log(`[${timestamp}] ${requestId} ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`);
  });

  next();
}

module.exports = logger;
