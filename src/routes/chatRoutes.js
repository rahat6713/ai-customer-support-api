import { Router } from 'express';
import { chat, getHistory, getHealth, getStats } from '../controllers/chatController.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';

export function createChatRoutes() {
  const router = Router();
  const limiter = createRateLimiter({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000),
    max: Number(process.env.RATE_LIMIT_MAX || 30)
  });

  router.post('/chat', limiter, chat);
  router.get('/history/:userId', getHistory);
  router.get('/health', getHealth);
  router.get('/stats', getStats);

  return router;
}
