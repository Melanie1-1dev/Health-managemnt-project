import { Router, Response } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get('/pregnancy', authenticate, async (req: AuthRequest, res: Response) => {
  const records = await prisma.pregnancyRecord.findMany({
    where: { userId: req.user!.userId },
    include: { vaccinations: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(records);
});

router.post('/pregnancy', authenticate, async (req: AuthRequest, res: Response) => {
  const { dueDate, lastPeriod, currentWeek, weight, notes } = req.body;
  const record = await prisma.pregnancyRecord.create({
    data: {
      userId: req.user!.userId,
      dueDate: new Date(dueDate),
      lastPeriod: lastPeriod ? new Date(lastPeriod) : null,
      currentWeek: currentWeek || 1,
      weight,
      notes,
    },
  });
  res.status(201).json(record);
});

router.put('/pregnancy/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const { currentWeek, weight, notes } = req.body;
  const record = await prisma.pregnancyRecord.updateMany({
    where: { id: req.params.id, userId: req.user!.userId },
    data: { currentWeek, weight, notes },
  });
  res.json(record);
});

router.get('/vaccinations', authenticate, async (req: AuthRequest, res: Response) => {
  const vaccinations = await prisma.vaccination.findMany({
    where: {
      pregnancyRecord: { userId: req.user!.userId },
    },
    orderBy: { scheduledDate: 'asc' },
  });
  res.json(vaccinations);
});

router.post('/vaccinations', authenticate, async (req: AuthRequest, res: Response) => {
  const { pregnancyRecordId, childName, vaccineName, scheduledDate, notes } = req.body;
  const vaccination = await prisma.vaccination.create({
    data: {
      pregnancyRecordId,
      childName,
      vaccineName,
      scheduledDate: new Date(scheduledDate),
      notes,
    },
  });
  res.status(201).json(vaccination);
});

router.patch('/vaccinations/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const { status, completedDate } = req.body;
  const vaccination = await prisma.vaccination.update({
    where: { id: req.params.id },
    data: {
      status,
      completedDate: completedDate ? new Date(completedDate) : undefined,
    },
  });
  res.json(vaccination);
});

router.get('/nutrition', authenticate, (_req: AuthRequest, res: Response) => {
  res.json({
    pregnancy: [
      { week: '1-12', advice: 'Take folic acid daily. Eat iron-rich foods: beans, spinach, meat.' },
      { week: '13-27', advice: 'Increase protein intake. Include calcium from milk and vegetables.' },
      { week: '28-40', advice: 'Eat small frequent meals. Stay hydrated. Prepare for breastfeeding.' },
    ],
    child: [
      { age: '0-6 months', advice: 'Exclusive breastfeeding. Vitamin A supplements at 6 months.' },
      { age: '6-12 months', advice: 'Introduce complementary foods: porridge, fruits, vegetables.' },
      { age: '1-2 years', advice: 'Balanced meals with protein, carbs, and vegetables daily.' },
    ],
  });
});

export default router;
