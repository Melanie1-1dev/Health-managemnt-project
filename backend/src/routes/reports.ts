import { Router, Response } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { role, userId } = req.user!;
  const where = role === 'ADMIN' || role === 'CHW' || role === 'PROVIDER' ? {} : { userId };

  const reports = await prisma.diseaseReport.findMany({
    where,
    include: { user: { select: { firstName: true, lastName: true, district: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(reports);
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { symptoms, location, district, description, severity } = req.body;
  if (!symptoms || !location || !district) {
    return res.status(400).json({ error: 'Symptoms, location, and district required' });
  }

  const report = await prisma.diseaseReport.create({
    data: {
      userId: req.user!.userId,
      symptoms,
      location,
      district,
      description,
      severity: severity || 'medium',
    },
  });

  const admins = await prisma.user.findMany({ where: { role: { in: ['ADMIN', 'CHW'] } } });
  for (const admin of admins) {
    await prisma.notification.create({
      data: {
        userId: admin.id,
        title: 'New Disease Report',
        message: `Report from ${district}: ${symptoms.slice(0, 80)}`,
        type: 'outbreak',
      },
    });
  }

  res.status(201).json(report);
});

router.patch('/:id/status', authenticate, authorize('ADMIN', 'CHW', 'PROVIDER'), async (req: AuthRequest, res: Response) => {
  const { status } = req.body;
  const report = await prisma.diseaseReport.update({
    where: { id: req.params.id },
    data: { status },
  });
  res.json(report);
});

router.get('/alerts', authenticate, async (_req: AuthRequest, res: Response) => {
  const recent = await prisma.diseaseReport.groupBy({
    by: ['district'],
    _count: { id: true },
    where: {
      createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      status: { in: ['PENDING', 'ESCALATED'] },
    },
  });

  const alerts = recent
    .filter((r) => r._count.id >= 3)
    .map((r) => ({
      district: r.district,
      count: r._count.id,
      level: r._count.id >= 10 ? 'critical' : r._count.id >= 5 ? 'high' : 'medium',
      message: `${r._count.id} reports in ${r.district} this week — possible outbreak`,
    }));

  res.json(alerts);
});

export default router;
