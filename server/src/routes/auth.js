import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { protect } from '../middleware/auth.js';

const router = Router();
const credentials = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100),
});

// Keep tokens small and expose only the fields the frontend needs.
const tokenFor = (user) => jwt.sign(
  { sub: user._id, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
);
const safeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

router.post('/register', asyncHandler(async (req, res) => {
  const parsed = credentials.extend({
    name: z.string().min(2).max(80),
  }).safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ message: parsed.error.issues[0].message });
  }

  const { name, email, password } = parsed.data;
  if (await User.exists({ email: email.toLowerCase() })) {
    return res.status(409).json({ message: 'Email already registered' });
  }

  // Store only a one-way password hash, never the submitted password.
  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 12),
  });

  res.status(201).json({ token: tokenFor(user), user: safeUser(user) });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const parsed = credentials.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Valid email and password are required' });
  }

  // Password is excluded by default in the schema, so explicitly select it for comparison.
  const user = await User.findOne({
    email: parsed.data.email.toLowerCase(),
  }).select('+password');

  if (!user || !(await bcrypt.compare(parsed.data.password, user.password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  res.json({ token: tokenFor(user), user: safeUser(user) });
}));

router.get('/me', protect, (req, res) => {
  res.json({ user: safeUser(req.user) });
});

export default router;
