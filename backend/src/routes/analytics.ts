import { Router, Response } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get('/dashboard', authenticate, authorize('ADMIN', 'CHW', 'PROVIDER'), async (_req: AuthRequest, res: Response) => {
  const [
    totalUsers,
    totalAppointments,
    pendingReports,
    activeConsultations,
    appointmentsByStatus,
    reportsByDistrict,
    recentAppointments,
    moodAverage,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.appointment.count(),
    prisma.diseaseReport.count({ where: { status: 'PENDING' } }),
    prisma.consultation.count({ where: { status: 'ACTIVE' } }),
    prisma.appointment.groupBy({ by: ['status'], _count: { id: true } }),
    prisma.diseaseReport.groupBy({
      by: ['district'],
      _count: { id: true },
      where: { createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
    }),
    prisma.appointment.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { patient: { select: { firstName: true, lastName: true } } },
    }),
    prisma.moodEntry.aggregate({ _avg: { mood: true, stress: true } }),
  ]);

  const usersByRole = await prisma.user.groupBy({ by: ['role'], _count: { id: true } });

  const monthlyAppointments = await prisma.$queryRaw<Array<{ month: string; count: number }>>`
    SELECT strftime('%Y-%m', date) as month, COUNT(*) as count
    FROM Appointment
    WHERE date >= date('now', '-6 months')
    GROUP BY month
    ORDER BY month
  `.catch(() => []);

  res.json({
    overview: {
      totalUsers,
      totalAppointments,
      pendingReports,
      activeConsultations,
      avgMood: moodAverage._avg.mood?.toFixed(1) || 'N/A',
      avgStress: moodAverage._avg.stress?.toFixed(1) || 'N/A',
    },
    charts: {
      appointmentsByStatus: appointmentsByStatus.map((a) => ({ name: a.status, value: a._count.id })),
      reportsByDistrict: reportsByDistrict.map((r) => ({ name: r.district, value: r._count.id })),
      usersByRole: usersByRole.map((u) => ({ name: u.role, value: u._count.id })),
      monthlyAppointments,
    },
    recentAppointments,
  });
});

router.get('/community', authenticate, async (_req: AuthRequest, res: Response) => {
  const [totalPatients, completedAppointments, resolvedReports, vaccinationsCompleted] = await Promise.all([
    prisma.user.count({ where: { role: 'PATIENT' } }),
    prisma.appointment.count({ where: { status: 'COMPLETED' } }),
    prisma.diseaseReport.count({ where: { status: 'RESOLVED' } }),
    prisma.vaccination.count({ where: { status: 'completed' } }),
  ]);

  res.json({
    stats: {
      totalPatients,
      completedAppointments,
      resolvedReports,
      vaccinationsCompleted,
    },
  });
});

export default router;
