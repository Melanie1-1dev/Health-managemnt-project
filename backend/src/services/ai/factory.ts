import type { AIProvider } from './index.js';
import { mockProvider } from './providers/mock.js';
import { openaiProvider } from './providers/openai.js';

export function getAIProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER || 'mock';

  switch (provider.toLowerCase()) {
    case 'openai':
      if (!process.env.OPENAI_API_KEY) {
        console.warn('[AI] OPENAI_API_KEY not set, falling back to mock provider');
        return mockProvider;
      }
      return openaiProvider;
    case 'mock':
    default:
      return mockProvider;
  }
}
