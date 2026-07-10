import { Router, Response } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { district, type, search } = req.query;
  const facilities = await prisma.healthFacility.findMany({
    where: {
      ...(district ? { district: String(district) } : {}),
      ...(type ? { type: String(type) } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: String(search) } },
              { address: { contains: String(search) } },
            ],
          }
        : {}),
    },
    orderBy: { name: 'asc' },
  });
  res.json(facilities);
});

router.get('/nearby', authenticate, async (req: AuthRequest, res: Response) => {
  const lat = parseFloat(String(req.query.lat || '-1.9403'));
  const lng = parseFloat(String(req.query.lng || '29.8739'));
  const radius = parseFloat(String(req.query.radius || '50'));

  const facilities = await prisma.healthFacility.findMany();

  const withDistance = facilities
    .filter((f) => f.latitude && f.longitude)
    .map((f) => {
      const dLat = ((f.latitude! - lat) * Math.PI) / 180;
      const dLng = ((f.longitude! - lng) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat * Math.PI) / 180) *
          Math.cos((f.latitude! * Math.PI) / 180) *
          Math.sin(dLng / 2) ** 2;
      const distance = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return { ...f, distance: Math.round(distance * 10) / 10 };
    })
    .filter((f) => f.distance <= radius)
    .sort((a, b) => a.distance - b.distance);

  res.json(withDistance);
});

router.get('/emergency-contacts', authenticate, async (_req: AuthRequest, res: Response) => {
  const contacts = await prisma.emergencyContact.findMany({
    where: { isActive: true },
    orderBy: { type: 'asc' },
  });
  res.json(contacts);
});

router.get('/providers', authenticate, async (_req: AuthRequest, res: Response) => {
  const providers = await prisma.user.findMany({
    where: { role: { in: ['PROVIDER', 'CHW'] } },
    select: { id: true, firstName: true, lastName: true, role: true, district: true, phone: true },
  });
  res.json(providers);
});

export default router;
