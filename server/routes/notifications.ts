import express from 'express';
import { db } from '../db';
import { NotificationLog, NotificationType } from '../../src/types';

const router = express.Router();

// List notifications
router.get('/', (req, res) => {
  const { customerId, type } = req.query;
  let list = [...db.notifications];

  if (customerId) {
    list = list.filter(n => n.customerId === customerId);
  }
  if (type && type !== 'ALL') {
    list = list.filter(n => n.type === type);
  }

  res.json({ success: true, count: list.length, notifications: list });
});

// Send notification (single or bulk target)
router.post('/send', (req, res) => {
  const {
    targetType, // 'SINGLE' | 'OVERDUE' | 'ALL_ACTIVE' | 'SELECTED'
    customerId,
    customerIds,
    notificationType,
    channel,
    title,
    messageTemplate,
    actorId,
    actorName,
    actorRole,
  } = req.body;

  let targetCustomers = [];

  if (targetType === 'SINGLE' && customerId) {
    const cust = db.customers.find(c => c.id === customerId);
    if (cust) targetCustomers.push(cust);
  } else if (targetType === 'OVERDUE') {
    const overdueContracts = db.contracts.filter(c => c.contractStatus === 'OVERDUE');
    const custIds = new Set(overdueContracts.map(c => c.customerId));
    targetCustomers = db.customers.filter(c => custIds.has(c.id));
  } else if (targetType === 'ALL_ACTIVE') {
    targetCustomers = db.customers.filter(c => c.status === 'ACTIVE' || c.status === 'OVERDUE');
  } else if (targetType === 'SELECTED' && Array.isArray(customerIds)) {
    targetCustomers = db.customers.filter(c => customerIds.includes(c.id));
  }

  if (targetCustomers.length === 0) {
    return res.status(400).json({ success: false, error: 'No recipients matched the target criteria.' });
  }

  const sentLogs: NotificationLog[] = [];

  targetCustomers.forEach(cust => {
    const activeContract = db.contracts.find(c => c.customerId === cust.id && c.contractStatus !== 'PAID_OFF');
    
    // Interpolate variables
    let finalMessage = messageTemplate || 'Please be reminded of your upcoming phone financing installment.';
    finalMessage = finalMessage.replace(/{{customer_name}}/g, cust.fullName);
    finalMessage = finalMessage.replace(/{{contract_id}}/g, activeContract?.contractId || 'N/A');
    finalMessage = finalMessage.replace(/{{amount}}/g, `₦${(activeContract?.installmentAmount || 0).toLocaleString()}`);
    finalMessage = finalMessage.replace(/{{balance}}/g, `₦${(activeContract?.outstandingBalance || 0).toLocaleString()}`);
    finalMessage = finalMessage.replace(/{{due_date}}/g, activeContract?.nextDueDate?.substring(0, 10) || 'Upcoming');
    finalMessage = finalMessage.replace(/{{company_name}}/g, db.settings.companyName);

    const log: NotificationLog = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      customerId: cust.id,
      customerName: cust.fullName,
      customerPhone: cust.phoneNumber,
      contractId: activeContract?.id,
      type: (notificationType as NotificationType) || 'GENERAL_ANNOUNCEMENT',
      channel: channel || 'SMS',
      title: title || 'Wizard Phone Finance Notification',
      message: finalMessage,
      status: 'DELIVERED',
      sentAt: new Date().toISOString(),
    };

    db.notifications.unshift(log);
    sentLogs.push(log);
  });

  db.addAuditLog(
    { id: actorId || 'usr-1', name: actorName || 'System Admin', role: (actorRole as any) || 'ADMIN' },
    'NOTIFICATION_SENT',
    `Bulk Dispatch (${targetCustomers.length} recipient${targetCustomers.length > 1 ? 's' : ''})`,
    `Sent "${title || 'Notice'}" via ${channel || 'SMS'} to ${targetCustomers.length} customer(s).`
  );

  res.json({
    success: true,
    count: sentLogs.length,
    notifications: sentLogs,
  });
});

export default router;
