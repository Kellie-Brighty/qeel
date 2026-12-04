import type { Context, Next } from 'hono';

/**
 * Fixed-window rate limiter, in-memory. Fine for a single instance; a
 * horizontally-scaled deployment would need this backed by Redis instead —
 * noted, not built, since we're not there yet.
 */
export function rateLimit({ windowMs, max }: { windowMs: number; max: number }) {
  const hits = new Map<string, { count: number; windowStart: number }>();

  // Bound memory: drop entries from windows that have definitely ended.
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (now - entry.windowStart > windowMs) hits.delete(key);
    }
  }, windowMs).unref();

  return async (c: Context, next: Next) => {
    const key = c.req.header('x-forwarded-for') ?? c.env?.incoming?.socket?.remoteAddress ?? 'unknown';
    const now = Date.now();
    const entry = hits.get(key);

    if (!entry || now - entry.windowStart > windowMs) {
      hits.set(key, { count: 1, windowStart: now });
      return next();
    }

    if (entry.count >= max) {
      c.header('Retry-After', String(Math.ceil((windowMs - (now - entry.windowStart)) / 1000)));
      return c.json({ error: 'rate limit exceeded' }, 429);
    }

    entry.count += 1;
    return next();
  };
}
