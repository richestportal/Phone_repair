import express from 'express';
import { db } from '../db';

const router = express.Router();

// Financial & Operational KPI Dashboard aggregates
router.get('/summary', (req, res) => {
  const totalCustomers = db.customers.length;
  const activeContracts = db.contracts.filter(c => c.contractStatus === 'ACTIVE' || c.contractStatus === 'OVERDUE');
  const completedContracts = db.contracts.filter(c => c.contractStatus === 'PAID_OFF');
  
  const totalFinancedDevices = db.devices.filter(d => d.stockStatus === 'FINANCED' || d.stockStatus === 'PAID_OFF').length;
  const inventoryInStock = db.devices.filter(d => d.stockStatus === 'IN_STOCK').length;

  const totalAmountFinanced = db.contracts.reduce((sum, c) => sum + c.financingPrice, 0);
  const totalAmountCollected = db.payments.filter(p => p.status === 'SUCCESSFUL').reduce((sum, p) => sum + p.amount, 0);
  const totalOutstandingBalance = db.contracts.reduce((sum, c) => sum + c.outstandingBalance, 0);

  // Today's collections
  const todayStr = new Date().toISOString().substring(0, 10);
  const todayCollections = db.payments
    .filter(p => p.status === 'SUCCESSFUL' && p.paymentDate.startsWith(todayStr))
    .reduce((sum, p) => sum + p.amount, 0);

  // Overdue contracts
  const overdueContracts = db.contracts.filter(c => c.contractStatus === 'OVERDUE');
  const totalOverdueAmount = overdueContracts.reduce((sum, c) => sum + c.outstandingBalance, 0);

  // Due Today & Due this week
  const today = new Date();
  const next7Days = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  
  const dueToday = db.contracts.filter(c => {
    if (c.contractStatus === 'PAID_OFF') return false;
    return c.nextDueDate?.substring(0, 10) === todayStr;
  });

  const dueThisWeek = db.contracts.filter(c => {
    if (c.contractStatus === 'PAID_OFF') return false;
    const due = new Date(c.nextDueDate);
    return due >= today && due <= next7Days;
  });

  // Devices health
  const devicesOnline = db.enrolledDevices.filter(d => d.isOnline).length;
  const devicesOffline = db.enrolledDevices.filter(d => !d.isOnline).length;
  const devicesRestricted = db.enrolledDevices.filter(d => d.managementState === 'RESTRICTED_MODE').length;
  const devicesWarning = db.enrolledDevices.filter(d => d.managementState === 'REMINDER_BANNER').length;

  // Payment success rate
  const totalPaymentAttempts = db.payments.length;
  const successfulPayments = db.payments.filter(p => p.status === 'SUCCESSFUL').length;
  const paymentSuccessRate = totalPaymentAttempts > 0 ? Math.round((successfulPayments / totalPaymentAttempts) * 100) : 100;

  // Monthly Revenue breakdown for charts
  const monthlyRevenue = [
    { month: 'Mar 2026', financed: 780000, collected: 620000 },
    { month: 'Apr 2026', financed: 1250000, collected: 940000 },
    { month: 'May 2026', financed: 1890000, collected: 1420000 },
    { month: 'Jun 2026', financed: 3540000, collected: 2180000 },
    { month: 'Jul 2026', financed: 4200000, collected: 3250000 },
    { month: 'Aug 2026', financed: 4990000, collected: 3810000 },
  ];

  // Daily collections for current week
  const dailyCollections = [
    { day: 'Mon', amount: 320000 },
    { day: 'Tue', amount: 480000 },
    { day: 'Wed', amount: 260000 },
    { day: 'Thu', amount: 640000 },
    { day: 'Fri', amount: 590000 },
    { day: 'Sat', amount: 720000 },
    { day: 'Sun', amount: 180000 },
  ];

  // Overdue Aging Buckets
  const agingAnalysis = {
    '1-7 days': overdueContracts.filter(c => c.daysOverdue <= 7).length,
    '8-14 days': overdueContracts.filter(c => c.daysOverdue > 7 && c.daysOverdue <= 14).length,
    '15-30 days': overdueContracts.filter(c => c.daysOverdue > 14 && c.daysOverdue <= 30).length,
    '30+ days': overdueContracts.filter(c => c.daysOverdue > 30).length,
  };

  res.json({
    success: true,
    kpis: {
      totalCustomers,
      activeContractsCount: activeContracts.length,
      completedContractsCount: completedContracts.length,
      totalFinancedDevices,
      inventoryInStock,
      totalAmountFinanced,
      totalAmountCollected,
      totalOutstandingBalance,
      todayCollections,
      overdueContractsCount: overdueContracts.length,
      totalOverdueAmount,
      dueTodayCount: dueToday.length,
      dueThisWeekCount: dueThisWeek.length,
      devicesOnline,
      devicesOffline,
      devicesRestricted,
      devicesWarning,
      paymentSuccessRate,
    },
    monthlyRevenue,
    dailyCollections,
    agingAnalysis,
  });
});

export default router;
