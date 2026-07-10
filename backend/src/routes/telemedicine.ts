import { Router, Response } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { role, userId } = req.user!;
  const where =
    role === 'PATIENT'
      ? { patientId: userId }
      : role === 'PROVIDER' || role === 'CHW'
      ? { providerId: userId }
      : {};

  const consultations = await prisma.consultation.findMany({
    where,
    include: {
      patient: { select: { id: true, firstName: true, lastName: true } },
      provider: { select: { id: true, firstName: true, lastName: true } },
      messages: { orderBy: { createdAt: 'asc' }, take: 1 },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(consultations);
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { providerId, scheduledAt, notes } = req.body;
  if (!providerId) return res.status(400).json({ error: 'Provider required' });

  const consultation = await prisma.consultation.create({
    data: {
      patientId: req.user!.userId,
      providerId,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      notes,
      status: 'SCHEDULED',
    },
    include: {
      provider: { select: { firstName: true, lastName: true } },
    },
  });

  await prisma.notification.create({
    data: {
      userId: providerId,
      title: 'New Consultation Request',
      message: 'A patient has requested an online consultation.',
      type: 'telemedicine',
    },
  });

  res.status(201).json(consultation);
});

router.patch('/:id/status', authenticate, async (req: AuthRequest, res: Response) => {
  const { status } = req.body;
  const consultation = await prisma.consultation.update({
    where: { id: req.params.id },
    data: {
      status,
      startedAt: status === 'ACTIVE' ? new Date() : undefined,
      endedAt: status === 'COMPLETED' ? new Date() : undefined,
    },
  });
  res.json(consultation);
});

router.get('/:id/messages', authenticate, async (req: AuthRequest, res: Response) => {
  const messages = await prisma.chatMessage.findMany({
    where: { consultationId: req.params.id },
    include: { user: { select: { firstName: true, lastName: true, role: true } } },
    orderBy: { createdAt: 'asc' },
  });
  res.json(messages);
});

router.post('/:id/messages', authenticate, async (req: AuthRequest, res: Response) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: 'Message required' });

  const message = await prisma.chatMessage.create({
    data: {
      consultationId: req.params.id,
      userId: req.user!.userId,
      content,
    },
    include: { user: { select: { firstName: true, lastName: true, role: true } } },
  });

  const consultation = await prisma.consultation.findUnique({ where: { id: req.params.id } });
  if (consultation) {
    const recipientId =
      req.user!.userId === consultation.patientId
        ? consultation.providerId
        : consultation.patientId;
    await prisma.notification.create({
      data: {
        userId: recipientId,
        title: 'New Consultation Message',
        message: content.slice(0, 100),
        type: 'telemedicine',
      },
    });
  }

  res.status(201).json(message);
});

export default router;
