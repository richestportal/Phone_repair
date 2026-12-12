import express from 'express';
import { db } from '../db';
import { Payment, PaymentMethod, PaymentStatus } from '../../src/types';

const router = express.Router();

// List payments
router.get('/', (req, res) => {
  const { contractId, customerId, method, search } = req.query;
  let list = [...db.payments];

  if (contractId) {
    list = list.filter(p => p.contractId === contractId);
  }
  if (customerId) {
    list = list.filter(p => p.customerId === customerId);
  }
  if (method && method !== 'ALL') {
    list = list.filter(p => p.paymentMethod === method);
  }
  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    list = list.filter(
      p =>
        p.paymentReference.toLowerCase().includes(q) ||
        p.customerName.toLowerCase().includes(q) ||
        p.receiptNumber.toLowerCase().includes(q) ||
        (p.gatewayTransactionId && p.gatewayTransactionId.toLowerCase().includes(q))
    );
  }

  res.json({ success: true, count: list.length, payments: list });
});

// Process a payment (Cash, Bank Transfer, Card, Paystack, Flutterwave)
router.post('/', (req, res) => {
  const {
    contractId,
    amount,
    paymentMethod,
    collectorStaffId,
    collectorStaffName,
    gatewayTransactionId,
    notes,
  } = req.body;

  const numAmount = Number(amount);
  if (!contractId || !numAmount || numAmount <= 0) {
    return res.status(400).json({ success: false, error: 'Valid contract ID and positive amount are required.' });
  }

  const contract = db.contracts.find(c => c.id === contractId || c.contractId === contractId);
  if (!contract) {
    return res.status(404).json({ success: false, error: 'Financing contract not found.' });
  }

  const customer = db.customers.find(c => c.id === contract.customerId);
  const paymentRef = `PAY-WF-${Math.floor(1000 + Math.random() * 9000)}`;
  const receiptNum = `REC-2026-${String(db.payments.length + 1).padStart(4, '0')}`;

  // 1. Allocate payment across installments (priority: OVERDUE first, then DUE, then earliest UPCOMING)
  const contractInstallments = db.installments
    .filter(i => i.contractId === contract.id && i.status !== 'PAID')
    .sort((a, b) => {
      // Prioritize overdue, then sort by installment number
      if (a.status === 'OVERDUE' && b.status !== 'OVERDUE') return -1;
      if (b.status === 'OVERDUE' && a.status !== 'OVERDUE') return 1;
      return a.installmentNumber - b.installmentNumber;
    });

  let remainingToAllocate = numAmount;
  const allocations: { installmentId: string; installmentNumber: number; amountAllocated: number }[] = [];

  for (const inst of contractInstallments) {
    if (remainingToAllocate <= 0) break;

    const needed = inst.amount - inst.amountPaid;
    const allocateThis = Math.min(needed, remainingToAllocate);

    inst.amountPaid += allocateThis;
    inst.remainingBalance = inst.amount - inst.amountPaid;
    remainingToAllocate -= allocateThis;

    allocations.push({
      installmentId: inst.id,
      installmentNumber: inst.installmentNumber,
      amountAllocated: allocateThis,
    });

    if (inst.amountPaid >= inst.amount) {
      inst.status = 'PAID';
      inst.paidDate = new Date().toISOString();
      inst.paymentReference = paymentRef;
      inst.daysOverdue = 0;
    } else {
      inst.status = 'PARTIALLY_PAID';
    }
  }

  // 2. Update contract totals
  contract.amountPaid += numAmount;
  contract.outstandingBalance = Math.max(0, contract.financingPrice - contract.amountPaid);

  // Recalculate next due date & overdue status
  const nextUnpaid = db.installments
    .filter(i => i.contractId === contract.id && i.status !== 'PAID')
    .sort((a, b) => a.installmentNumber - b.installmentNumber)[0];

  if (nextUnpaid) {
    contract.nextDueDate = nextUnpaid.dueDate;
    const isPastDue = new Date(nextUnpaid.dueDate) < new Date();
    if (isPastDue) {
      contract.contractStatus = 'OVERDUE';
      const diffDays = Math.ceil((Date.now() - new Date(nextUnpaid.dueDate).getTime()) / (1000 * 60 * 60 * 24));
      contract.daysOverdue = Math.max(0, diffDays);
    } else {
      contract.contractStatus = 'ACTIVE';
      contract.daysOverdue = 0;
    }
  } else {
    // Contract Completed!
    contract.contractStatus = 'PAID_OFF';
    contract.outstandingBalance = 0;
    contract.nextDueDate = 'Completed';
    contract.daysOverdue = 0;

    // Release Device in Inventory & MDM
    const dev = db.devices.find(d => d.id === contract.deviceId);
    if (dev) {
      dev.stockStatus = 'PAID_OFF';
    }

    const mdm = db.enrolledDevices.find(m => m.contractId === contract.id);
    if (mdm) {
      mdm.managementState = 'RELEASED';
      mdm.enrollmentStatus = 'UNENROLLED';
      mdm.activePolicy = {
        lockScreenMessage: 'Financing Completed! Device Fully Owned.',
        paymentBannerEnabled: false,
        appRestrictionsActive: false,
        emergencyCallAllowed: true,
        supportDialerAllowed: true,
      };

      db.addAuditLog(
        { id: 'system', name: 'Automated MDM Engine', role: 'SUPER_ADMIN' },
        'DEVICE_RELEASED',
        `Device ${mdm.deviceManagementId} (${contract.deviceModel})`,
        `Contract ${contract.contractId} fully paid off (₦${contract.amountPaid.toLocaleString()}). Released device management.`
      );
    }

    // Auto-send Completion Notification
    if (customer) {
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        customerId: customer.id,
        customerName: customer.fullName,
        customerPhone: customer.phoneNumber,
        contractId: contract.id,
        type: 'CONTRACT_COMPLETED',
        channel: 'SMS',
        title: 'Financing Completed! 🎉',
        message: `Congratulations ${customer.fullName}! Your contract ${contract.contractId} for ${contract.deviceModel} is 100% paid off. Device management is released!`,
        status: 'DELIVERED',
        sentAt: new Date().toISOString(),
      });
    }
  }

  // If customer had overdue state cleared, reset MDM to Normal
  const mdm = db.enrolledDevices.find(m => m.contractId === contract.id);
  if (mdm && contract.contractStatus === 'ACTIVE' && mdm.managementState !== 'RELEASED') {
    mdm.managementState = 'NORMAL';
    mdm.activePolicy.paymentBannerEnabled = false;
    mdm.activePolicy.appRestrictionsActive = false;
    mdm.activePolicy.lockScreenMessage = undefined;
    mdm.activePolicy.restrictionReason = undefined;
  }

  // 3. Create Payment record
  const newPayment: Payment = {
    id: `pay-${Date.now()}`,
    paymentReference: paymentRef,
    contractId: contract.id,
    customerId: contract.customerId,
    customerName: contract.customerName,
    amount: numAmount,
    paymentMethod: (paymentMethod as PaymentMethod) || 'BANK_TRANSFER',
    paymentDate: new Date().toISOString(),
    collectorStaffId: collectorStaffId || 'usr-3',
    collectorStaffName: collectorStaffName || 'Finance Officer',
    status: 'SUCCESSFUL',
    receiptNumber: receiptNum,
    gatewayTransactionId,
    notes,
    allocatedInstallments: allocations,
  };

  db.payments.unshift(newPayment);

  // Send Payment Received Notification
  if (customer) {
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      customerId: customer.id,
      customerName: customer.fullName,
      customerPhone: customer.phoneNumber,
      contractId: contract.id,
      type: 'PAYMENT_RECEIVED',
      channel: 'SMS',
      title: 'Payment Received',
      message: `Payment of ₦${numAmount.toLocaleString()} received for Contract ${contract.contractId}. Remaining balance: ₦${contract.outstandingBalance.toLocaleString()}. Receipt: ${receiptNum}.`,
      status: 'DELIVERED',
      sentAt: new Date().toISOString(),
    });
  }

  // 4. Audit Log
  db.addAuditLog(
    { id: collectorStaffId || 'usr-3', name: collectorStaffName || 'Finance Officer', role: 'FINANCE_OFFICER' },
    'PAYMENT_CREATED',
    `Payment ${paymentRef} (${receiptNum})`,
    `Recorded payment of ₦${numAmount.toLocaleString()} via ${paymentMethod} for Contract ${contract.contractId}. Outstanding: ₦${contract.outstandingBalance.toLocaleString()}.`
  );

  res.json({
    success: true,
    payment: newPayment,
    contract,
    allocations,
  });
});

// Paystack & Flutterwave server-side verification webhook/endpoint simulator
router.post('/verify-gateway', (req, res) => {
  const { reference, gateway, contractId, amount } = req.body;
  
  if (!reference || !contractId) {
    return res.status(400).json({ success: false, error: 'Reference and Contract ID required for verification' });
  }

  // Server-side verification simulation (in production would call Paystack / Flutterwave verify endpoints)
  const isSimulatedValid = reference.length > 5;
  if (!isSimulatedValid) {
    return res.status(400).json({ success: false, error: 'Gateway verification failed. Invalid transaction reference.' });
  }

  res.json({
    success: true,
    verified: true,
    gateway: gateway || 'PAYSTACK',
    reference,
    amount: Number(amount) || 50000,
    gatewayStatus: 'success',
    gatewayMessage: 'Transaction verified and settled via Nigerian Central Switch / NIBSS.',
  });
});

export default router;
