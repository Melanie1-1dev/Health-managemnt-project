import { Router, Response } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const medications = await prisma.medication.findMany({
    where: { userId: req.user!.userId, isActive: true },
    include: { logs: { orderBy: { takenAt: 'desc' }, take: 7 } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(medications);
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { name, dosage, frequency, times, startDate, endDate, notes } = req.body;
  if (!name || !dosage || !frequency || !times) {
    return res.status(400).json({ error: 'Name, dosage, frequency, and times required' });
  }

  const medication = await prisma.medication.create({
    data: {
      userId: req.user!.userId,
      name,
      dosage,
      frequency,
      times: JSON.stringify(times),
      startDate: new Date(startDate || Date.now()),
      endDate: endDate ? new Date(endDate) : null,
      notes,
    },
  });

  await prisma.notification.create({
    data: {
      userId: req.user!.userId,
      title: 'Medication Reminder Set',
      message: `Reminder set for ${name} — ${frequency}`,
      type: 'medication',
    },
  });

  res.status(201).json({ ...medication, times: JSON.parse(medication.times) });
});

router.post('/:id/log', authenticate, async (req: AuthRequest, res: Response) => {
  const med = await prisma.medication.findFirst({
    where: { id: req.params.id, userId: req.user!.userId },
  });
  if (!med) return res.status(404).json({ error: 'Not found' });

  const log = await prisma.medicationLog.create({
    data: { medicationId: med.id, taken: req.body.taken !== false },
  });
  res.status(201).json(log);
});

router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  await prisma.medication.updateMany({
    where: { id: req.params.id, userId: req.user!.userId },
    data: { isActive: false },
  });
  res.json({ message: 'Medication deactivated' });
});

export default router;
