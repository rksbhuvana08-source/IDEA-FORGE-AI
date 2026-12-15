import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { dbService, isUsingFirestore } from '../services/dbService.js';
import { signLocalToken } from '../middleware/auth.js';
import { capabilities } from '../config/env.js';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().email('Valid email required'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  institution: z.string().max(120).optional(),
  department: z.string().max(120).optional(),
});

const loginSchema = z.object({
  email: z.string().email('Valid email required'),
  password: z.string().min(1, 'Password is required'),
});

export async function register(req, res) {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid input' });
    }
    const { name, email, password, institution, department } = parsed.data;
    const existing = await dbService.getUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await dbService.createUser({
      name,
      email,
      passwordHash,
      institution,
      department,
    });

    const token = signLocalToken(created);
    const { passwordHash: _ph, ...safeUser } = created;
    await dbService.logUsage({ userId: created.uid, module: 'auth', action: 'register' });

    return res.status(201).json({ token, user: safeUser });
  } catch (err) {
    console.error('[Auth Register Error]', err);
    return res.status(500).json({ error: 'Registration failed.' });
  }
}

export async function login(req, res) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid credentials' });
    }
    const { email, password } = parsed.data;
    const user = await dbService.getUserByEmail(email);
    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    if (user.disabled) {
      return res.status(403).json({ error: 'Your account has been disabled by an administrator.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const updated = await dbService.updateUser(user.uid, {
      lastLoginAt: new Date().toISOString(),
    });
    const token = signLocalToken(updated || user);
    const { passwordHash: _ph, ...safeUser } = updated || user;
    await dbService.logUsage({ userId: user.uid, module: 'auth', action: 'login' });

    return res.json({ token, user: safeUser });
  } catch (err) {
    console.error('[Auth Login Error]', err);
    return res.status(500).json({ error: 'Login failed.' });
  }
}

export async function firebaseSync(req, res) {
  const { name, institution, department } = req.body || {};
  const updates = { lastLoginAt: new Date().toISOString() };
  if (typeof name === 'string' && name.trim().length >= 2) updates.name = name.trim();
  if (typeof institution === 'string') updates.institution = institution.trim();
  if (typeof department === 'string') updates.department = department.trim();

  const updated = await dbService.updateUser(req.user.uid, updates);
  const { passwordHash: _ph, ...safeUser } = updated || req.user;
  return res.json({ user: safeUser });
}

export async function getMe(req, res) {
  return res.json({
    user: req.user,
    capabilities: {
      geminiConnected: capabilities.hasGemini,
      databaseMode: isUsingFirestore() ? 'firebase-firestore' : 'local-persistent-store',
    },
  });
}
