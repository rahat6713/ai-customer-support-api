import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { chatRequestSchema } from '../validators/schemas.js';
import { conversationStore } from '../store/conversationStore.js';
import { aiService, AIProviderError } from '../services/aiService.js';
import { AppError } from '../middleware/errorHandler.js';

const userIdSchema = z.string().trim().min(3).max(64).regex(/^[A-Za-z0-9_-]+$/);

export async function chat(req, res, next) {
  try {
    const parsed = chatRequestSchema.parse(req.body);
    const existingHistory = conversationStore.getHistory(parsed.userId);
    const analysis = await aiService.analyze(parsed.message, existingHistory);

    const turn = {
      id: randomUUID(),
      message: parsed.message,
      analysis,
      createdAt: new Date().toISOString()
    };

    const history = conversationStore.appendTurn(parsed.userId, turn);

    res.status(200).json({
      success: true,
      data: {
        userId: parsed.userId,
        message: parsed.message,
        analysis,
        response: analysis.response,
        createdAt: turn.createdAt
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'INVALID_REQUEST', 'Invalid request payload', error.flatten().fieldErrors));
    }
    if (error instanceof AIProviderError) {
      return next(new AppError(502, 'AI_PROVIDER_FAILURE', error.message));
    }
    next(error);
  }
}

export function getHistory(req, res, next) {
  try {
    const parsed = userIdSchema.parse(req.params.userId);
    res.status(200).json({
      success: true,
      data: {
        userId: parsed,
        history: conversationStore.getHistory(parsed)
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'INVALID_USER_ID', 'Invalid user ID'));
    }
    next(error);
  }
}

export function getHealth(req, res) {
  res.status(200).json({
    success: true,
    status: 'healthy',
    provider: process.env.AI_PROVIDER === 'gemini' ? 'gemini' : 'mock',
    timestamp: new Date().toISOString()
  });
}

export function getStats(req, res) {
  res.status(200).json({ success: true, data: conversationStore.getStats() });
}
