import express from 'express';
import { db } from '../db';
import { FinancingContract, Installment, PaymentFrequency } from '../../src/types';

const router = express.Router();

// List all financing contracts
router.get('/', (req, res) => {
  const { status, customerId, search } = req.query;
  let list = [...db.contracts];

  if (status && status !== 'ALL') {
    list = list.filter(c => c.contractStatus === status);
  }

  if (customerId) {
    list = list.filter(c => c.customerId === customerId);
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    list = list.filter(
      c =>
        c.contractId.toLowerCase().includes(q) ||
        c.customerName.toLowerCase().includes(q) ||
        c.deviceModel.toLowerCase().includes(q) ||
        c.customerPhone.includes(q)
    );
  }

  res.json({ success: true, count: list.length, contracts: list });
});

// Get single contract with its installment breakdown and payment history
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const contract = db.contracts.find(c => c.id === id || c.contractId === id);
  if (!contract) {
    return res.status(404).json({ success: false, error: 'Contract not found' });
  }

  const installments = db.installments.filter(inst => inst.contractId === contract.id);
  const payments = db.payments.filter(p => p.contractId === contract.id);
  const customer = db.customers.find(c => c.id === contract.customerId);
  const device = db.devices.find(d => d.id === contract.deviceId);
  const mdm = db.enrolledDevices.find(m => m.contractId === contract.id);

  res.json({
    success: true,
    contract,
    installments: installments.sort((a, b) => a.installmentNumber - b.installmentNumber),
    payments,
    customer,
    device,
    mdm,
  });
});

// Create new financing contract with auto-generated installment schedules
router.post('/', (req, res) => {
  const {
    customerId,
    deviceId,
    cashPrice,
    financingPrice,
    depositAmount,
    totalInstallments,
    paymentFrequency,
    firstDueDate,
    gracePeriodDays,
  } = req.body;

  if (!customerId || !deviceId || !financingPrice || !depositAmount || !totalInstallments) {
    return res.status(400).json({
      success: false,
      error: 'Customer, Device, Financing Price, Deposit, and Total Installments are required.',
    });
  }

  const customer = db.customers.find(c => c.id === customerId);
  const device = db.devices.find(d => d.id === deviceId);

  if (!customer) {
    return res.status(400).json({ success: false, error: 'Selected customer not found.' });
  }
  if (!device) {
    return res.status(400).json({ success: false, error: 'Selected device not found.' });
  }

  const numFinancingPrice = Number(financingPrice);
  const numDeposit = Number(depositAmount);
  const numTotalInstallments = Number(totalInstallments);
  const amountFinanced = numFinancingPrice - numDeposit;

  if (amountFinanced <= 0) {
    return res.status(400).json({ success: false, error: 'Deposit cannot equal or exceed total financing price.' });
  }

  const installmentAmount = Math.round((amountFinanced / numTotalInstallments) * 100) / 100;
  const frequency: PaymentFrequency = (paymentFrequency as PaymentFrequency) || 'MONTHLY';
  const startDueDate = firstDueDate ? new Date(firstDueDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const contractNum = `WF-2026-${String(db.contracts.length + 1).padStart(4, '0')}`;
  const contractId = `cont-${Date.now()}`;

  // Helper to calculate next dates
  const calculateDueDate = (startDate: Date, index: number, freq: PaymentFrequency) => {
    const d = new Date(startDate);
    if (freq === 'DAILY') {
      d.setDate(d.getDate() + index);
    } else if (freq === 'WEEKLY') {
      d.setDate(d.getDate() + index * 7);
    } else if (freq === 'BIWEEKLY') {
      d.setDate(d.getDate() + index * 14);
    } else {
      // Monthly default
      d.setMonth(d.getMonth() + index);
    }
    return d.toISOString();
  };

  const finalDueDate = calculateDueDate(startDueDate, numTotalInstallments - 1, frequency);

  // Mask IMEI
  const maskedImei =
    device.imei1.length > 7
      ? `${device.imei1.substring(0, 4)}********${device.imei1.substring(device.imei1.length - 3)}`
      : device.imei1;

  const newContract: FinancingContract = {
    id: contractId,
    contractId: contractNum,
    customerId: customer.id,
    customerName: customer.fullName,
    customerPhone: customer.phoneNumber,
    deviceId: device.id,
    deviceModel: `${device.brand} ${device.model}`,
    deviceImeiMasked: maskedImei,
    cashPrice: Number(cashPrice) || device.cashPrice,
    financingPrice: numFinancingPrice,
    depositAmount: numDeposit,
    amountFinanced,
    totalInstallments: numTotalInstallments,
    installmentAmount,
    paymentFrequency: frequency,
    firstDueDate: startDueDate.toISOString(),
    finalDueDate,
    gracePeriodDays: Number(gracePeriodDays) || db.settings.gracePeriodDaysDefault,
    contractStatus: 'ACTIVE',
    amountPaid: numDeposit, // deposit is credited
    outstandingBalance: amountFinanced,
    nextDueDate: startDueDate.toISOString(),
    daysOverdue: 0,
    agreementAcceptedAt: new Date().toISOString(),
    consentRecordHash: `sha256-${Math.random().toString(36).substring(2, 15)}`,
    createdAt: new Date().toISOString(),
  };

  // Generate Installment records
  const generatedInstallments: Installment[] = [];
  for (let i = 0; i < numTotalInstallments; i++) {
    const dueDate = calculateDueDate(startDueDate, i, frequency);
    const inst: Installment = {
      id: `inst-${Date.now()}-${i + 1}`,
      contractId: newContract.id,
      installmentNumber: i + 1,
      dueDate,
      amount: installmentAmount,
      amountPaid: 0,
      remainingBalance: installmentAmount,
      status: i === 0 && new Date(dueDate) <= new Date() ? 'DUE' : 'UPCOMING',
      daysOverdue: 0,
    };
    generatedInstallments.push(inst);
  }

  // Update in DB
  db.contracts.unshift(newContract);
  db.installments.push(...generatedInstallments);

  // Update Device Stock Status & links
  device.stockStatus = 'FINANCED';
  device.assignedCustomerId = customer.id;
  device.assignedContractId = newContract.id;

  // Create initial DPC MDM record for this phone
  const mdmId = `DPC-WIZ-${5000 + db.enrolledDevices.length + 1}`;
  const mdmRecord = {
    id: `mdm-${Date.now()}`,
    deviceId: device.id,
    deviceManagementId: mdmId,
    customerId: customer.id,
    contractId: newContract.id,
    enrollmentStatus: 'PENDING_AUTHORIZATION' as const,
    managementState: 'NORMAL' as const,
    isOnline: false,
    lastCheckInTimestamp: new Date().toISOString(),
    agentVersion: 'v2.4.1 (Build 20260810)',
    androidOsVersion: 'Android 14',
    batteryLevel: 100,
    isCompliant: true,
    enrollmentDate: new Date().toISOString(),
    activePolicy: {
      paymentBannerEnabled: false,
      appRestrictionsActive: false,
      emergencyCallAllowed: true,
      supportDialerAllowed: true,
    },
    hardwareSerial: device.serialNumber,
    enrollmentToken: `tok_wiz_${Math.random().toString(36).substring(2, 10)}`,
  };
  db.enrolledDevices.push(mdmRecord);

  // Record Deposit Payment
  const depositPayment = {
    id: `pay-${Date.now()}`,
    paymentReference: `PAY-DEP-${Math.floor(1000 + Math.random() * 9000)}`,
    contractId: newContract.id,
    customerId: customer.id,
    customerName: customer.fullName,
    amount: numDeposit,
    paymentMethod: 'CASH' as const,
    paymentDate: new Date().toISOString(),
    collectorStaffId: 'usr-4',
    collectorStaffName: 'Aisha Bello',
    status: 'SUCCESSFUL' as const,
    receiptNumber: `REC-2026-${String(db.payments.length + 1).padStart(4, '0')}`,
    notes: 'Initial financing down-payment deposit.',
  };
  db.payments.unshift(depositPayment);

  // Audit Log
  db.addAuditLog(
    { id: 'usr-4', name: 'Aisha Bello', role: 'SALES_STAFF' },
    'CONTRACT_CREATED',
    `Contract ${newContract.contractId} (${customer.fullName})`,
    `Created ${numTotalInstallments}-${frequency.toLowerCase()} financing contract for ${device.brand} ${device.model}. Deposit: ₦${numDeposit.toLocaleString()}, Financed: ₦${amountFinanced.toLocaleString()}.`
  );

  res.json({
    success: true,
    contract: newContract,
    installments: generatedInstallments,
    mdm: mdmRecord,
  });
});

export default router;
