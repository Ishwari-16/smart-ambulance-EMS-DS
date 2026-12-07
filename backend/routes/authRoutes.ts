import { Router } from 'express';
import crypto from 'crypto';
import { db } from '../config/db.ts';
import { serializeUser } from '../models/serializers.ts';
import type { DbUserRow } from '../models/serializers.ts';
import {
  hashPassword,
  verifyPassword,
  signAuthToken,
  requireAuth,
  requireRole,
  isValidEmail,
} from '../utils/auth.ts';
import type { AccountStatus, AuthenticatedRequest, UserRole } from '../utils/auth.ts';

const VALID_ROLES: UserRole[] = ['Admin', 'Dispatcher', 'Hospital Staff'];
const PUBLIC_SIGNUP_ROLES: UserRole[] = ['Dispatcher', 'Hospital Staff'];

function isStaffApprovalRequired(): boolean {
  return process.env.REQUIRE_STAFF_APPROVAL?.trim().toLowerCase() === 'true';
}

export const authRouter = Router();

// Check system bootstrap & approval policy status (public, returns no sensitive data)
authRouter.get('/status', (_req, res) => {
  const userCount = (db.prepare('SELECT COUNT(*) AS count FROM users').get() as { count: number }).count;
  const adminCount = (
    db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'Admin'").get() as { count: number }
  ).count;
  const envPasscodeConfigured = Boolean(
    process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0
  );

  res.json({
    hasUsers: userCount > 0,
    hasAdmin: adminCount > 0,
    envPasscodeConfigured,
    requireStaffApproval: isStaffApprovalRequired(),
  });
});

// One-time First-Run Admin Setup endpoint (locks itself once an Admin exists or ADMIN_PASSCODE is configured)
authRouter.post('/bootstrap', (req, res) => {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode) {
    res.status(403).json({
      error:
        'An administrator passcode is configured in server environment settings. Sign in directly using that passcode on the Sign In tab.',
    });
    return;
  }

  const { name, email, password, confirmPassword } = req.body || {};
  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const cleanPassword = typeof password === 'string' ? password : '';
  const cleanConfirm = typeof confirmPassword === 'string' ? confirmPassword : undefined;

  if (!cleanName || cleanName.length < 2) {
    res.status(400).json({ error: 'Please enter your full name (minimum 2 characters).' });
    return;
  }

  if (!isValidEmail(cleanEmail)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  if (cleanPassword.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    return;
  }

  if (cleanConfirm !== undefined && cleanPassword !== cleanConfirm) {
    res.status(400).json({ error: 'Password and Confirm Password do not match.' });
    return;
  }

  try {
    const createdUser = db.transaction(() => {
      const adminCount = (
        db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'Admin'").get() as { count: number }
      ).count;

      if (adminCount > 0) {
        throw new Error('BOOTSTRAP_LOCKED');
      }

      const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
      if (existingEmail) {
        throw new Error('EMAIL_EXISTS');
      }

      const passwordHash = hashPassword(cleanPassword);
      const result = db
        .prepare("INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, 'Admin', 'Approved')")
        .run(cleanName, cleanEmail, passwordHash);

      return db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid) as DbUserRow;
    })();

    const userDto = serializeUser(createdUser);
    res.status(201).json({
      user: userDto,
      approvalRequired: false,
      message: 'Initial Administrator account created successfully. Please sign in to continue.',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : '';
    if (message === 'BOOTSTRAP_LOCKED') {
      res.status(403).json({
        error:
          'First-Run Admin Setup is locked because an Administrator account already exists. Please sign in.',
      });
      return;
    }
    if (message === 'EMAIL_EXISTS') {
      res.status(409).json({ error: 'An account with this email address already exists.' });
      return;
    }
    res.status(500).json({ error: 'Failed to create initial Admin account.' });
  }
});

// Public Sign Up for Dispatcher and Hospital Staff accounts only (never allows public Admin registration)
authRouter.post('/register', (req, res) => {
  const { name, email, password, confirmPassword, role } = req.body || {};
  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const cleanPassword = typeof password === 'string' ? password : '';
  const cleanConfirm = typeof confirmPassword === 'string' ? confirmPassword : undefined;
  const requestedRole = typeof role === 'string' ? (role.trim() as UserRole) : 'Dispatcher';

  if (!cleanName || cleanName.length < 2) {
    res.status(400).json({ error: 'Full name is required (minimum 2 characters).' });
    return;
  }

  if (!isValidEmail(cleanEmail)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  if (cleanPassword.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    return;
  }

  if (cleanConfirm !== undefined && cleanPassword !== cleanConfirm) {
    res.status(400).json({ error: 'Password and Confirm Password do not match.' });
    return;
  }

  if (!VALID_ROLES.includes(requestedRole)) {
    res.status(400).json({ error: 'Please select a valid role (Dispatcher or Hospital Staff).' });
    return;
  }

  if (!PUBLIC_SIGNUP_ROLES.includes(requestedRole)) {
    res.status(403).json({
      error:
        'Public Admin registration is disabled. Only Dispatcher and Hospital Staff accounts can be registered via Sign Up.',
    });
    return;
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
  if (existing) {
    res.status(409).json({
      error: 'An account with this email address already exists. Please sign in instead.',
    });
    return;
  }

  const approvalRequired = isStaffApprovalRequired();
  const accountStatus: AccountStatus = approvalRequired ? 'Pending' : 'Approved';
  const passwordHash = hashPassword(cleanPassword);

  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)')
    .run(cleanName, cleanEmail, passwordHash, requestedRole, accountStatus);

  const createdRow = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid) as DbUserRow;
  const userDto = serializeUser(createdRow);

  res.status(201).json({
    user: userDto,
    approvalRequired,
    message: approvalRequired
      ? `Your ${requestedRole} account was created and is Pending Approval by an Administrator.`
      : `Your ${requestedRole} account has been created successfully. Please sign in to continue.`,
  });
});

// Sign In endpoint
authRouter.post('/login', (req, res) => {
  const { email, password, role, rememberMe } = req.body || {};
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const cleanPassword = typeof password === 'string' ? password : '';
  const selectedRole =
    typeof role === 'string' && role.trim().length > 0 ? (role.trim() as UserRole) : undefined;
  const shouldRemember = Boolean(rememberMe);

  if (!isValidEmail(cleanEmail) || !cleanPassword) {
    res.status(400).json({ error: 'Please provide a valid email address and password.' });
    return;
  }

  if (selectedRole && !VALID_ROLES.includes(selectedRole)) {
    res.status(400).json({ error: 'Invalid role specified.' });
    return;
  }

  // Optional env-configured ADMIN_PASSCODE support (overrides fallback admin password when configured)
  const envAdminPasscode = process.env.ADMIN_PASSCODE?.trim();
  const existingRow = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail) as DbUserRow | undefined;

  if (envAdminPasscode) {
    const a = Buffer.from(cleanPassword);
    const b = Buffer.from(envAdminPasscode);
    const passcodeMatches = a.length === b.length && crypto.timingSafeEqual(a, b);

    if (passcodeMatches && (!existingRow || existingRow.role === 'Admin')) {
      let adminUser = existingRow;
      if (!adminUser) {
        const hash = hashPassword(envAdminPasscode);
        const inserted = db
          .prepare("INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, 'Admin', 'Approved')")
          .run('System Administrator', cleanEmail, hash);
        adminUser = db.prepare('SELECT * FROM users WHERE id = ?').get(inserted.lastInsertRowid) as DbUserRow;
      }

      if (selectedRole && selectedRole !== 'Admin') {
        res.status(403).json({
          error: `This administrator account cannot sign in as '${selectedRole}'.`,
        });
        return;
      }

      const userDto = serializeUser(adminUser);
      const token = signAuthToken(
        {
          id: userDto.id,
          email: userDto.email,
          name: userDto.name,
          role: userDto.role,
        },
        shouldRemember
      );
      res.json({ token, user: userDto });
      return;
    }
  }

  if (!existingRow || !verifyPassword(cleanPassword, existingRow.password_hash)) {
    res.status(401).json({ error: 'Invalid email address or password.' });
    return;
  }

  if (selectedRole && existingRow.role !== selectedRole) {
    res.status(403).json({
      error: `This account is registered under '${existingRow.role}', not '${selectedRole}'.`,
    });
    return;
  }

  if (existingRow.status !== 'Approved') {
    res.status(403).json({
      error:
        'Your account is currently Pending Approval. Please wait for an Administrator to approve your access.',
    });
    return;
  }

  const userDto = serializeUser(existingRow);
  const token = signAuthToken(
    {
      id: userDto.id,
      email: userDto.email,
      name: userDto.name,
      role: userDto.role,
    },
    shouldRemember
  );

  res.json({ token, user: userDto });
});

// Verify current session
authRouter.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.user });
});

// Logout acknowledgment
authRouter.post('/logout', requireAuth, (_req, res) => {
  res.json({ message: 'Signed out successfully.' });
});

// Admin-only staff account listing
authRouter.get('/users', requireAuth, requireRole('Admin'), (_req, res) => {
  const rows = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all() as DbUserRow[];
  res.json({ users: rows.map(serializeUser) });
});

// Admin-only staff account creation
authRouter.post('/users', requireAuth, requireRole('Admin'), (req, res) => {
  const { name, email, password, role } = req.body || {};
  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const cleanPassword = typeof password === 'string' ? password : '';
  const requestedRole = typeof role === 'string' ? (role.trim() as UserRole) : 'Dispatcher';

  if (!cleanName || !isValidEmail(cleanEmail) || cleanPassword.length < 6 || !VALID_ROLES.includes(requestedRole)) {
    res.status(400).json({ error: 'Invalid user details provided.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
  if (existing) {
    res.status(409).json({ error: 'A staff account with this email already exists.' });
    return;
  }

  const passwordHash = hashPassword(cleanPassword);
  const result = db
    .prepare("INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, 'Approved')")
    .run(cleanName, cleanEmail, passwordHash, requestedRole);

  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid) as DbUserRow;
  res.status(201).json({ user: serializeUser(row) });
});

// Admin-only account approval status update
authRouter.patch('/users/:id/approval', requireAuth, requireRole('Admin'), (req, res) => {
  const userId = Number(req.params.id);
  const { status } = req.body || {};

  if (!Number.isInteger(userId) || userId <= 0) {
    res.status(400).json({ error: 'Invalid user ID.' });
    return;
  }

  if (status !== 'Approved' && status !== 'Pending') {
    res.status(400).json({ error: "Status must be 'Approved' or 'Pending'." });
    return;
  }

  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as DbUserRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'User account not found.' });
    return;
  }

  if (existing.role === 'Admin' && status === 'Pending') {
    res.status(400).json({ error: 'Administrator accounts cannot be set to Pending.' });
    return;
  }

  db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, userId);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as DbUserRow;
  res.json({ user: serializeUser(updated) });
});
