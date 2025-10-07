import { Request, Response, NextFunction } from 'express';
import redis from '../config/redis';
import { env } from '../config/env';

export const rateLimiter = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `ratelimit:${ip}`;

    const current = await redis.incr(key);

    if (current === 1) {
      await redis.pexpire(key, env.RATE_LIMIT_WINDOW_MS);
    }

    if (current > env.RATE_LIMIT_MAX_REQUESTS) {
      res.status(429).json({
        success: false,
        message: 'Too many requests, please try again later',
      });
      return;
    }

    res.setHeader('X-RateLimit-Limit', env.RATE_LIMIT_MAX_REQUESTS.toString());
    res.setHeader('X-RateLimit-Remaining', (env.RATE_LIMIT_MAX_REQUESTS - current).toString());

    next();
  } catch (error) {
    // If Redis fails, allow the request
    next();
  }
};
