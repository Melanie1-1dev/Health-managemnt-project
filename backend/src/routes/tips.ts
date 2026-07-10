import { Router, Response } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { category } = req.query;
  const tips = await prisma.healthTip.findMany({
    where: category ? { category: String(category) } : {},
    orderBy: { createdAt: 'desc' },
  });
  res.json(tips);
});

router.get('/personalized', authenticate, async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
  const tips = await prisma.healthTip.findMany({
    where: {
      OR: [{ targetRole: 'all' }, { targetRole: user?.role.toLowerCase() || 'patient' }],
    },
    take: 10,
    orderBy: { createdAt: 'desc' },
  });
  res.json(tips);
});

router.post('/:id/read', authenticate, async (req: AuthRequest, res: Response) => {
  await prisma.healthTipRead.upsert({
    where: { userId_tipId: { userId: req.user!.userId, tipId: req.params.id } },
    create: { userId: req.user!.userId, tipId: req.params.id },
    update: { readAt: new Date() },
  });
  res.json({ message: 'Marked as read' });
});

export default router;
