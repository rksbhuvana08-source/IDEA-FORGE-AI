import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { firebaseAuth } from '../config/firebase.js';
import { dbService } from '../services/dbService.js';

export function signLocalToken(user) {
  return jwt.sign(
    {
      uid: user.uid,
      email: user.email,
      role: user.role || 'student',
      name: user.name,
    },
    env.jwtSecret,
    { expiresIn: '7d' }
  );
}

async function resolveUserFromToken(token) {
  // 1. Try Firebase ID token verification if Firebase Admin is configured
  if (firebaseAuth) {
    try {
      const decoded = await firebaseAuth.verifyIdToken(token);
      let user = await dbService.getUserById(decoded.uid);
      if (!user) {
        user = await dbService.createUser({
          uid: decoded.uid,
          email: decoded.email || `${decoded.uid}@firebase.user`,
          name: decoded.name || decoded.email?.split('@')[0] || 'Innovator',
        });
      }
      if (user.disabled) {
        const disabledErr = new Error('Account disabled by administrator');
        disabledErr.isDisabled = true;
        throw disabledErr;
      }
      return user;
    } catch (fbErr) {
      if (fbErr?.isDisabled) {
        throw fbErr;
      }
      // Fall through to local JWT verification if token wasn't a Firebase ID token
    }
  }

  // 2. Verify local signed JWT
  const payload = jwt.verify(token, env.jwtSecret);
  const user = await dbService.getUserById(payload.uid);
  if (!user) {
    throw new Error('User no longer exists');
  }
  if (user.disabled) {
    throw new Error('Account disabled by administrator');
  }
  return user;
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please log in.' });
    }
    const user = await resolveUserFromToken(token);
    const { passwordHash, ...safeUser } = user;
    req.user = safeUser;
    next();
  } catch (err) {
    return res.status(401).json({ error: err.message || 'Invalid or expired authentication token.' });
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    if (token) {
      const user = await resolveUserFromToken(token);
      const { passwordHash, ...safeUser } = user;
      req.user = safeUser;
    } else {
      req.user = null;
    }
  } catch {
    req.user = null;
  }
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Administrator role required.' });
  }
  next();
}
