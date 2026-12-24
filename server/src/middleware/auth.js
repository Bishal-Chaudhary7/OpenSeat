import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const jwtSecret = () => process.env.JWT_SECRET || 'openseat-dev-secret';

export function signToken(user) {
  return jwt.sign({ id: user._id.toString(), role: user.role }, jwtSecret(), { expiresIn: '7d' });
}

function readToken(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
}

export async function protect(req, res, next) {
  const token = readToken(req);
  if (!token) return res.status(401).json({ message: 'Please log in to continue.' });

  try {
    const payload = jwt.verify(token, jwtSecret());
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ message: 'This account no longer exists.' });
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
  }
}

/** Attaches req.user when a valid token is present, but never blocks the request. */
export async function optionalAuth(req, res, next) {
  const token = readToken(req);
  if (!token) return next();

  try {
    const payload = jwt.verify(token, jwtSecret());
    const user = await User.findById(payload.id);
    if (user) req.user = user;
  } catch {
    // Ignore invalid tokens for public endpoints.
  }
  return next();
}

export const requireRole = (role) => (req, res, next) => {
  if (!req.user || req.user.role !== role) {
    return res.status(403).json({
      message: role === 'employer' ? 'Only employers can do that.' : 'Only job seekers can do that.',
    });
  }
  return next();
};
