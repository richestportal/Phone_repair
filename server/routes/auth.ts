import express from 'express';
import { db, ROLE_DEFAULT_PERMISSIONS } from '../db';
import { UserRole, Permission } from '../../src/types';

const router = express.Router();

// Get current session or active user
router.get('/me', (req, res) => {
  const userId = (req.query.userId as string) || 'usr-1'; // default to Super Admin
  const user = db.users.find(u => u.id === userId) || db.users[0];
  res.json({ success: true, user });
});

// List all staff/users
router.get('/users', (req, res) => {
  res.json({ success: true, users: db.users });
});

// Switch active user or login
router.post('/login', (req, res) => {
  const { email, role, userId } = req.body;
  let user = db.users.find(u => u.id === userId || u.email === email);
  
  if (!user && role) {
    user = db.users.find(u => u.role === role);
  }
  
  if (!user) {
    user = db.users[0]; // fallback
  }

  db.addAuditLog(
    { id: user.id, name: user.name, role: user.role },
    'LOGIN',
    'Session Authentication',
    `User ${user.name} logged into ${user.role} workspace.`
  );

  res.json({ success: true, user, token: `jwt_token_${user.id}_${Date.now()}` });
});

// Create new staff member
router.post('/users', (req, res) => {
  const { name, email, phone, role, permissions } = req.body;
  if (!name || !email || !role) {
    return res.status(400).json({ success: false, error: 'Name, email, and role are required.' });
  }

  const existing = db.users.find(u => u.email === email);
  if (existing) {
    return res.status(400).json({ success: false, error: 'User with this email already exists.' });
  }

  const assignedPermissions: Permission[] = permissions || ROLE_DEFAULT_PERMISSIONS[role as UserRole] || [];

  const newUser = {
    id: `usr-${Date.now()}`,
    name,
    email,
    phone: phone || '',
    role: role as UserRole,
    permissions: assignedPermissions,
    status: 'ACTIVE' as const,
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);

  db.addAuditLog(
    { id: 'usr-1', name: 'Chief Babatunde Adeyemi', role: 'SUPER_ADMIN' },
    'STAFF_CREATED',
    `Staff Member #${newUser.id}`,
    `Created new staff account for ${name} as ${role}.`
  );

  res.json({ success: true, user: newUser });
});

// Update staff permissions
router.patch('/users/:id/permissions', (req, res) => {
  const { id } = req.params;
  const { permissions, role } = req.body;

  const user = db.users.find(u => u.id === id);
  if (!user) {
    return res.status(404).json({ success: false, error: 'User not found' });
  }

  if (permissions) user.permissions = permissions;
  if (role) user.role = role;

  db.addAuditLog(
    { id: 'usr-1', name: 'Chief Babatunde Adeyemi', role: 'SUPER_ADMIN' },
    'STAFF_PERMISSION_CHANGED',
    `Staff Member ${user.name}`,
    `Updated permissions matrix for ${user.name} (${user.role}).`
  );

  res.json({ success: true, user });
});

export default router;
