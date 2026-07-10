/**
 * AI Integration Layer — HealthConnect Rwanda
 *
 * This module is intentionally separated from core business logic.
 * Swap AI_PROVIDER in .env to connect OpenAI or other providers.
 * Default: mock provider for hackathon/demo without API keys.
 */

export interface SymptomCheckInput {
  symptoms: string[];
  age?: number;
  gender?: string;
  language?: 'en' | 'rw';
}

export interface SymptomCheckResult {
  possibleConditions: Array<{ name: string; probability: string; description: string }>;
  urgency: 'low' | 'medium' | 'high' | 'emergency';
  nextSteps: string[];
  disclaimer: string;
}

export interface ChatInput {
  message: string;
  language?: 'en' | 'rw';
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export interface ChatResult {
  reply: string;
  language: 'en' | 'rw';
  sources?: string[];
}

export interface HealthTipInput {
  userRole: string;
  interests?: string[];
  language?: 'en' | 'rw';
}

export interface HealthTipResult {
  tips: Array<{ title: string; content: string; category: string }>;
}

export interface AIProvider {
  checkSymptoms(input: SymptomCheckInput): Promise<SymptomCheckResult>;
  chat(input: ChatInput): Promise<ChatResult>;
  generatePersonalizedTips(input: HealthTipInput): Promise<HealthTipResult>;
}

export { mockProvider } from './providers/mock.js';
export { openaiProvider } from './providers/openai.js';
export { getAIProvider } from './factory.js';
