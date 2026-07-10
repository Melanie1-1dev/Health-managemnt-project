import type {
  AIProvider,
  SymptomCheckInput,
  SymptomCheckResult,
  ChatInput,
  ChatResult,
  HealthTipInput,
  HealthTipResult,
} from '../index.js';

const OPENAI_API = 'https://api.openai.com/v1/chat/completions';

async function callOpenAI(systemPrompt: string, userPrompt: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  const response = await fetch(OPENAI_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`);
  }

  const data = await response.json() as { choices: Array<{ message: { content: string } }> };
  return data.choices[0]?.message?.content || 'Unable to generate response.';
}

export const openaiProvider: AIProvider = {
  async checkSymptoms(input: SymptomCheckInput): Promise<SymptomCheckResult> {
    const lang = input.language || 'en';
    const systemPrompt = `You are a healthcare triage assistant for Rwanda. Respond in JSON only with keys: possibleConditions (array of {name, probability, description}), urgency (low|medium|high|emergency), nextSteps (array of strings), disclaimer (string). Language: ${lang}. Always recommend visiting a health center.`;

    const userPrompt = `Symptoms: ${input.symptoms.join(', ')}. Age: ${input.age || 'unknown'}. Gender: ${input.gender || 'unknown'}.`;

    try {
      const raw = await callOpenAI(systemPrompt, userPrompt);
      const parsed = JSON.parse(raw) as SymptomCheckResult;
      return parsed;
    } catch {
      const { mockProvider } = await import('./mock.js');
      return mockProvider.checkSymptoms(input);
    }
  },

  async chat(input: ChatInput): Promise<ChatResult> {
    const lang = input.language || 'en';
    const systemPrompt = `You are HealthConnect Rwanda health assistant. Provide basic health information in ${lang === 'rw' ? 'Kinyarwanda' : 'English'}. Be helpful, culturally sensitive for Rwanda. Never diagnose — always recommend professional care for serious issues.`;

    const history = input.conversationHistory?.map((m) => `${m.role}: ${m.content}`).join('\n') || '';
    const userPrompt = history ? `${history}\nuser: ${input.message}` : input.message;

    try {
      const reply = await callOpenAI(systemPrompt, userPrompt);
      return { reply, language: lang, sources: ['OpenAI Health Assistant'] };
    } catch {
      const { mockProvider } = await import('./mock.js');
      return mockProvider.chat(input);
    }
  },

  async generatePersonalizedTips(input: HealthTipInput): Promise<HealthTipResult> {
    const lang = input.language || 'en';
    const systemPrompt = `Generate 3 personalized health tips in JSON format: { tips: [{ title, content, category }] }. Language: ${lang}. Role: ${input.userRole}.`;

    try {
      const raw = await callOpenAI(systemPrompt, `Interests: ${input.interests?.join(', ') || 'general wellness'}`);
      return JSON.parse(raw) as HealthTipResult;
    } catch {
      const { mockProvider } = await import('./mock.js');
      return mockProvider.generatePersonalizedTips(input);
    }
  },
};
