import express from 'express';
import { db } from '../db';

const router = express.Router();

// List audit logs
router.get('/', (req, res) => {
  const { action, search } = req.query;
  let list = [...db.auditLogs];

  if (action && action !== 'ALL') {
    list = list.filter(a => a.action === action);
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    list = list.filter(
      a =>
        a.actorName.toLowerCase().includes(q) ||
        a.targetEntity.toLowerCase().includes(q) ||
        a.details.toLowerCase().includes(q) ||
        a.ipAddress.includes(q)
    );
  }

  res.json({ success: true, count: list.length, logs: list });
});

export default router;
