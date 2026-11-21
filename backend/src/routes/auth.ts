import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import { body, validationResult } from 'express-validator';
import prisma from '../lib/prisma.js';
import { signToken, sanitizeUser } from '../lib/auth.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

const hashResetToken = (token: string) => createHash('sha256').update(token).digest('hex');

router.post('/forgot-password', [body('email').isEmail().normalizeEmail()], async (req: AuthRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'Enter a valid email address' });

  // Avoid presenting the endpoint as functional in deployments that cannot deliver the link.
  if (process.env.NODE_ENV === 'production') {
    return res.status(503).json({ error: 'Password reset is not configured. Please contact support.' });
  }

  const user = await prisma.user.findUnique({ where: { email: req.body.email } });
  // Keep the response the same for known and unknown addresses to prevent account discovery.
  if (!user) return res.json({ message: 'If an account exists for that email, password reset instructions are ready.' });

  await prisma.passwordReset.deleteMany({ where: { userId: user.id } });
  const token = randomBytes(32).toString('base64url');
  await prisma.passwordReset.create({
    data: { userId: user.id, tokenHash: hashResetToken(token), expiresAt: new Date(Date.now() + 30 * 60 * 1000) },
  });

  // Expose a short-lived link only in development; production requires configured email delivery.
  const response: { message: string; resetUrl?: string } = {
    message: 'If an account exists for that email, password reset instructions are ready.',
  };
  if (process.env.NODE_ENV !== 'production') {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    response.resetUrl = `${frontendUrl}/reset-password?token=${encodeURIComponent(token)}`;
  }
  return res.json(response);
});

router.post('/reset-password', [
  body('token').isString().notEmpty(),
  body('password').isLength({ min: 8 }),
], async (req: AuthRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'Use a valid reset link and a password with at least 8 characters.' });

  const reset = await prisma.passwordReset.findUnique({ where: { tokenHash: hashResetToken(req.body.token) } });
  if (!reset || reset.expiresAt <= new Date()) {
    if (reset) await prisma.passwordReset.delete({ where: { id: reset.id } });
    return res.status(400).json({ error: 'This reset link is invalid or expired. Request a new one.' });
  }

  const hashedPassword = await bcrypt.hash(req.body.password, 12);
  await prisma.$transaction([
    prisma.user.update({ where: { id: reset.userId }, data: { password: hashedPassword } }),
    prisma.passwordReset.deleteMany({ where: { userId: reset.userId } }),
  ]);
  return res.json({ message: 'Password updated. You can now sign in with your new password.' });
});

router.post(
  '/register',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('firstName').trim().notEmpty(),
    body('lastName').trim().notEmpty(),
    body('role').optional().isIn(['PATIENT', 'CHW', 'PROVIDER', 'ADMIN']),
  ],
  async (req: AuthRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password, firstName, lastName, phone, role, district, language } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashed,
        firstName,
        lastName,
        phone,
        role: role || 'PATIENT',
        district,
        language: language || 'en',
      },
    });

    const token = signToken({ userId: user.id, email: user.email, role: user.role });
    res.status(201).json({ token, user: sanitizeUser(user) });
  }
);

router.post(
  '/login',
  [body('email').isEmail().normalizeEmail(), body('password').notEmpty()],
  async (req: AuthRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = signToken({ userId: user.id, email: user.email, role: user.role });
    res.json({ token, user: sanitizeUser(user) });
  }
);

router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(sanitizeUser(user));
});

router.put('/me', authenticate, async (req: AuthRequest, res: Response) => {
  const { firstName, lastName, phone, district, language } = req.body;
  const user = await prisma.user.update({
    where: { id: req.user!.userId },
    data: { firstName, lastName, phone, district, language },
  });
  res.json(sanitizeUser(user));
});

export default router;
