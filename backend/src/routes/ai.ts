import { Router, Response } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';
import { getAIProvider } from '../services/ai/factory.js';

const router = Router();
const ai = getAIProvider();

router.post('/symptom-check', authenticate, async (req: AuthRequest, res: Response) => {
  const { symptoms, age, gender, language } = req.body;
  if (!symptoms?.length) return res.status(400).json({ error: 'Symptoms required' });

  const result = await ai.checkSymptoms({ symptoms, age, gender, language });

  const record = await prisma.symptomCheck.create({
    data: {
      userId: req.user!.userId,
      symptoms: JSON.stringify(symptoms),
      conditions: JSON.stringify(result.possibleConditions),
      nextSteps: JSON.stringify(result.nextSteps),
      urgency: result.urgency,
    },
  });

  res.json({ ...result, id: record.id });
});

router.get('/symptom-check/history', authenticate, async (req: AuthRequest, res: Response) => {
  const history = await prisma.symptomCheck.findMany({
    where: { userId: req.user!.userId },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });
  res.json(history.map((h) => ({
    ...h,
    symptoms: JSON.parse(h.symptoms),
    conditions: JSON.parse(h.conditions),
    nextSteps: JSON.parse(h.nextSteps),
  })));
});

router.post('/chat', authenticate, async (req: AuthRequest, res: Response) => {
  const { message, language, conversationHistory } = req.body;
  if (!message) return res.status(400).json({ error: 'Message required' });

  const result = await ai.chat({ message, language, conversationHistory });

  await prisma.chatMessage.create({
    data: {
      userId: req.user!.userId,
      content: message,
      isAI: false,
      language: language || 'en',
    },
  });

  await prisma.chatMessage.create({
    data: {
      userId: req.user!.userId,
      content: result.reply,
      isAI: true,
      language: result.language,
    },
  });

  res.json(result);
});

router.get('/chat/history', authenticate, async (req: AuthRequest, res: Response) => {
  const messages = await prisma.chatMessage.findMany({
    where: { userId: req.user!.userId, consultationId: null },
    orderBy: { createdAt: 'asc' },
    take: 50,
  });
  res.json(messages);
});

router.post('/personalized-tips', authenticate, async (req: AuthRequest, res: Response) => {
  const { interests, language } = req.body;
  const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
  const result = await ai.generatePersonalizedTips({
    userRole: user?.role || 'PATIENT',
    interests,
    language: language || user?.language as 'en' | 'rw',
  });
  res.json(result);
});

export default router;
