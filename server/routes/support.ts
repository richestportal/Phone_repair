import express from 'express';
import { db } from '../db';
import { SupportTicket, TicketCategory, TicketStatus } from '../../src/types';

const router = express.Router();

// List tickets
router.get('/tickets', (req, res) => {
  const { status, category, customerId } = req.query;
  let list = [...db.tickets];

  if (status && status !== 'ALL') {
    list = list.filter(t => t.status === status);
  }
  if (category && category !== 'ALL') {
    list = list.filter(t => t.category === category);
  }
  if (customerId) {
    list = list.filter(t => t.customerId === customerId);
  }

  res.json({ success: true, count: list.length, tickets: list });
});

// Create new ticket (by customer or staff)
router.post('/tickets', (req, res) => {
  const {
    customerId,
    contractId,
    category,
    subject,
    priority,
    message,
    senderName,
    senderType,
  } = req.body;

  if (!customerId || !subject || !message) {
    return res.status(400).json({ success: false, error: 'Customer ID, subject, and message are required.' });
  }

  const customer = db.customers.find(c => c.id === customerId);
  if (!customer) {
    return res.status(404).json({ success: false, error: 'Customer not found.' });
  }

  const ticketNum = `TKT-${String(db.tickets.length + 85).padStart(4, '0')}`;
  const isDispute = category === 'DISPUTE';

  const newTicket: SupportTicket = {
    id: `tkt-${Date.now()}`,
    ticketNumber: ticketNum,
    customerId: customer.id,
    customerName: customer.fullName,
    customerPhone: customer.phoneNumber,
    contractId,
    category: (category as TicketCategory) || 'OTHER',
    subject,
    priority: (priority as any) || (isDispute ? 'HIGH' : 'MEDIUM'),
    status: 'OPEN',
    restrictionFreezeActive: isDispute, // Auto freeze restrictions if it's a payment dispute!
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messages: [
      {
        id: `msg-${Date.now()}`,
        senderType: senderType || 'CUSTOMER',
        senderName: senderName || customer.fullName,
        message,
        timestamp: new Date().toISOString(),
      },
    ],
  };

  db.tickets.unshift(newTicket);

  db.addAuditLog(
    { id: customer.id, name: customer.fullName, role: 'CUSTOMER' },
    isDispute ? 'DISPUTE_FREEZE_TOGGLED' : 'CUSTOMER_UPDATED',
    `Ticket #${newTicket.ticketNumber} (${newTicket.category})`,
    `Opened ticket: "${newTicket.subject}". Auto-restriction freeze: ${isDispute ? 'ACTIVE' : 'INACTIVE'}.`
  );

  res.json({ success: true, ticket: newTicket });
});

// Reply to ticket
router.post('/tickets/:id/reply', (req, res) => {
  const { id } = req.params;
  const { message, senderName, senderType, isInternalNote, newStatus } = req.body;

  const ticket = db.tickets.find(t => t.id === id || t.ticketNumber === id);
  if (!ticket) {
    return res.status(404).json({ success: false, error: 'Ticket not found' });
  }

  ticket.messages.push({
    id: `msg-${Date.now()}`,
    senderType: senderType || 'STAFF',
    senderName: senderName || 'Support Representative',
    message,
    isInternalNote: Boolean(isInternalNote),
    timestamp: new Date().toISOString(),
  });

  ticket.updatedAt = new Date().toISOString();
  if (newStatus) {
    ticket.status = newStatus as TicketStatus;
  } else if (senderType === 'STAFF') {
    ticket.status = 'WAITING_CUSTOMER';
  } else {
    ticket.status = 'IN_PROGRESS';
  }

  res.json({ success: true, ticket });
});

// Toggle restriction freeze for disputes
router.post('/tickets/:id/freeze-restrictions', (req, res) => {
  const { id } = req.params;
  const { freeze, actorId, actorName, actorRole } = req.body;

  const ticket = db.tickets.find(t => t.id === id || t.ticketNumber === id);
  if (!ticket) {
    return res.status(404).json({ success: false, error: 'Ticket not found' });
  }

  ticket.restrictionFreezeActive = Boolean(freeze);
  ticket.updatedAt = new Date().toISOString();

  db.addAuditLog(
    { id: actorId || 'usr-3', name: actorName || 'Finance Officer', role: (actorRole as any) || 'FINANCE_OFFICER' },
    'DISPUTE_FREEZE_TOGGLED',
    `Ticket #${ticket.ticketNumber} (${ticket.customerName})`,
    `Manual restriction freeze changed to: ${ticket.restrictionFreezeActive ? 'ACTIVE (Protects customer phone from lockout)' : 'INACTIVE'}`
  );

  res.json({ success: true, ticket });
});

// Update ticket status
router.patch('/tickets/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, assignedStaffId, assignedStaffName } = req.body;

  const ticket = db.tickets.find(t => t.id === id || t.ticketNumber === id);
  if (!ticket) {
    return res.status(404).json({ success: false, error: 'Ticket not found' });
  }

  if (status) ticket.status = status as TicketStatus;
  if (assignedStaffId) ticket.assignedStaffId = assignedStaffId;
  if (assignedStaffName) ticket.assignedStaffName = assignedStaffName;
  ticket.updatedAt = new Date().toISOString();

  res.json({ success: true, ticket });
});

export default router;
