import { Router, Response } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { role, userId } = req.user!;
  const where = role === 'PATIENT'
    ? { patientId: userId }
    : role === 'PROVIDER' || role === 'CHW'
    ? { providerId: userId }
    : {};

  const appointments = await prisma.appointment.findMany({
    where,
    include: {
      patient: { select: { id: true, firstName: true, lastName: true, phone: true } },
      provider: { select: { id: true, firstName: true, lastName: true } },
      facility: true,
    },
    orderBy: { date: 'desc' },
  });
  res.json(appointments);
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { providerId, facilityId, date, time, reason } = req.body;
  if (!date || !time || !reason) return res.status(400).json({ error: 'Date, time, and reason required' });

  const appointment = await prisma.appointment.create({
    data: {
      patientId: req.user!.userId,
      providerId,
      facilityId,
      date: new Date(date),
      time,
      reason,
    },
    include: { facility: true, provider: { select: { firstName: true, lastName: true } } },
  });

  await prisma.notification.create({
    data: {
      userId: req.user!.userId,
      title: 'Appointment Booked',
      message: `Your appointment on ${time} has been scheduled.`,
      type: 'appointment',
    },
  });

  res.status(201).json(appointment);
});

router.patch('/:id/status', authenticate, authorize('PROVIDER', 'CHW', 'ADMIN'), async (req: AuthRequest, res: Response) => {
  const { status } = req.body;
  const appointment = await prisma.appointment.update({
    where: { id: req.params.id },
    data: { status },
  });

  await prisma.notification.create({
    data: {
      userId: appointment.patientId,
      title: 'Appointment Updated',
      message: `Your appointment status is now: ${status}`,
      type: 'appointment',
    },
  });

  res.json(appointment);
});

router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const appointment = await prisma.appointment.findUnique({ where: { id: req.params.id } });
  if (!appointment) return res.status(404).json({ error: 'Not found' });
  if (appointment.patientId !== req.user!.userId && req.user!.role === 'PATIENT') {
    return res.status(403).json({ error: 'Forbidden' });
  }

  await prisma.appointment.update({
    where: { id: req.params.id },
    data: { status: 'CANCELLED' },
  });
  res.json({ message: 'Appointment cancelled' });
});

export default router;
