export function createRateLimiter({ windowMs = 60_000, max = 30 } = {}) {
  const requests = new Map();

  return (req, res, next) => {
    const now = Date.now();
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const userId = typeof req.body?.userId === 'string' ? req.body.userId : 'unknown';
    const key = `${ip}:${userId}`;

    for (const [storedKey, record] of requests) {
      if (now - record.start >= windowMs) requests.delete(storedKey);
    }

    const record = requests.get(key);
    if (!record) {
      requests.set(key, { start: now, count: 1 });
      return next();
    }

    if (now - record.start >= windowMs) {
      requests.set(key, { start: now, count: 1 });
      return next();
    }

    record.count += 1;
    if (record.count > max) {
      res.set('Retry-After', String(Math.ceil((windowMs - (now - record.start)) / 1000)));
      return res.status(429).json({
        success: false,
        error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests; please try again later.' }
      });
    }

    next();
  };
}
