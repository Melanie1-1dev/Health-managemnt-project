import { Router, Response } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get('/mood', authenticate, async (req: AuthRequest, res: Response) => {
  const entries = await prisma.moodEntry.findMany({
    where: { userId: req.user!.userId },
    orderBy: { date: 'desc' },
    take: 30,
  });
  res.json(entries);
});

router.post('/mood', authenticate, async (req: AuthRequest, res: Response) => {
  const { mood, stress, sleep, notes } = req.body;
  if (mood === undefined) return res.status(400).json({ error: 'Mood rating required (1-5)' });

  const entry = await prisma.moodEntry.create({
    data: { userId: req.user!.userId, mood, stress, sleep, notes },
  });
  res.status(201).json(entry);
});

router.get('/resources', authenticate, (_req: AuthRequest, res: Response) => {
  res.json({
    breathingExercises: [
      { name: '4-7-8 Breathing', steps: ['Inhale for 4 seconds', 'Hold for 7 seconds', 'Exhale for 8 seconds', 'Repeat 4 times'], duration: '5 min' },
      { name: 'Box Breathing', steps: ['Inhale 4 seconds', 'Hold 4 seconds', 'Exhale 4 seconds', 'Hold 4 seconds'], duration: '5 min' },
      { name: 'Deep Belly Breathing', steps: ['Place hand on belly', 'Breathe deeply through nose', 'Feel belly rise', 'Exhale slowly through mouth'], duration: '3 min' },
    ],
    stressTips: [
      'Take regular breaks during work',
      'Connect with friends and family',
      'Practice gratitude daily',
      'Limit social media consumption',
      'Get 7-8 hours of sleep',
      'Exercise for at least 30 minutes daily',
    ],
    emergencyContacts: [
      { name: 'Rwanda Mental Health Helpline', phone: '105' },
      { name: 'Inshuti Zacu', phone: '105' },
    ],
  });
});

export default router;
