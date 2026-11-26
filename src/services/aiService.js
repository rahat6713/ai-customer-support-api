import { aiResponseSchema } from '../validators/schemas.js';
import { MockProvider } from '../providers/mockProvider.js';
import { GeminiProvider } from '../providers/geminiProvider.js';

export class AITimeoutError extends Error {
  constructor() {
    super('The AI provider timed out');
    this.name = 'AITimeoutError';
  }
}

export class AIProviderError extends Error {
  constructor(message) {
    super(message);
    this.name = 'AIProviderError';
  }
}

const fallbackResponse = {
  intent: 'other',
  sentiment: 'neutral',
  priority: 'medium',
  language: 'English',
  response: 'Thank you for your message. A support specialist will review the details and help you next.'
};

function createProvider() {
  if (process.env.AI_PROVIDER === 'gemini') {
    return new GeminiProvider({
      apiKey: process.env.GEMINI_API_KEY,
      model: process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite'
    });
  }
  return new MockProvider();
}

export class AIService {
  constructor(provider = createProvider(), timeoutMs = 5000) {
    this.provider = provider;
    this.timeoutMs = timeoutMs;
  }

  async analyze(message, conversationHistory = []) {
    const context = conversationHistory
      .slice(-10)
      .map((turn) => `Customer: ${turn.message}\nAssistant: ${turn.analysis.response}`)
      .join('\n');

    try {
      const generated = await Promise.race([
        Promise.resolve().then(() => this.provider.generate({ message, context })),
        new Promise((_, reject) => {
          setTimeout(() => reject(new AITimeoutError()), this.timeoutMs);
        })
      ]);

      return aiResponseSchema.parse(generated);
    } catch (error) {
      // A timeout or invalid AI output is converted into a safe, predictable result.
      if (error instanceof AITimeoutError || error.name === 'AITimeoutError') {
        return { ...fallbackResponse, intent: 'other', sentiment: 'neutral', priority: 'high' };
      }

      if (error?.name === 'ZodError') {
        return { ...fallbackResponse, sentiment: 'neutral', priority: 'medium' };
      }

      // Provider/configuration failures remain controlled server errors.
      throw new AIProviderError(error instanceof Error ? error.message : 'AI provider request failed');
    }
  }
}

export const aiService = new AIService();
