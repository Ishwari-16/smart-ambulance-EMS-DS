import jwt from 'jsonwebtoken';
import crypto from 'crypto';

// Read secret from environment; fall back to an in-memory CSPRNG secret if unset
const RUNTIME_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

function getJwtSecret() {
  return process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length > 0
    ? process.env.JWT_SECRET.trim()
    : RUNTIME_FALLBACK_SECRET;
}

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';

// In-memory revoked token store (with expiration timestamp cleanup)
const revokedTokens = new Map();

export function signToken(payload, rememberMe = false) {
  const expiresIn = rememberMe ? '7d' : JWT_EXPIRES_IN;
  return jwt.sign(payload, getJwtSecret(), { expiresIn });
}

export function verifyToken(token) {
  if (revokedTokens.has(token)) {
    const err = new Error('Token has been revoked');
    err.name = 'TokenRevokedError';
    throw err;
  }
  return jwt.verify(token, getJwtSecret());
}

export function revokeToken(token) {
  if (!token) return;
  try {
    const decoded = jwt.decode(token);
    const expMs = decoded && decoded.exp ? decoded.exp * 1000 : Date.now() + 8 * 3600 * 1000;
    revokedTokens.set(token, expMs);
    // Clean expired entries periodically
    const now = Date.now();
    for (const [key, exp] of revokedTokens.entries()) {
      if (exp < now) revokedTokens.delete(key);
    }
  } catch {
    revokedTokens.set(token, Date.now() + 8 * 3600 * 1000);
  }
}
