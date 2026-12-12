import express from 'express';
import { db } from '../db';

const router = express.Router();

// Get settings
router.get('/', (req, res) => {
  res.json({ success: true, settings: db.settings });
});

// Update settings
router.patch('/', (req, res) => {
  Object.assign(db.settings, req.body);

  db.addAuditLog(
    { id: 'usr-1', name: 'Chief Babatunde Adeyemi', role: 'SUPER_ADMIN' },
    'STAFF_PERMISSION_CHANGED',
    'System Configuration',
    'Updated business settings and device policy parameters.'
  );

  res.json({ success: true, settings: db.settings });
});

export default router;
