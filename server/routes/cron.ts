import express from 'express';
import { db } from '../db';

const router = express.Router();

// Trigger background jobs manually or via cron
router.post('/run-jobs', (req, res) => {
  const { jobName } = req.body;
  const results: string[] = [];

  // 1. Recalculate overdue statuses
  const now = new Date();
  let updatedOverdueCount = 0;
  let automatedRemindersSent = 0;
  let policyEscalations = 0;

  db.contracts.forEach(contract => {
    if (contract.contractStatus === 'PAID_OFF' || contract.contractStatus === 'CANCELLED') return;

    const unpaidInstallments = db.installments.filter(i => i.contractId === contract.id && i.status !== 'PAID');
    const pastDueInstallments = unpaidInstallments.filter(i => new Date(i.dueDate) < now);

    if (pastDueInstallments.length > 0) {
      contract.contractStatus = 'OVERDUE';
      const earliestDue = pastDueInstallments.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())[0];
      const diffTime = Math.abs(now.getTime() - new Date(earliestDue.dueDate).getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      contract.daysOverdue = diffDays;
      updatedOverdueCount++;

      // Check MDM escalation if auto-escalation enabled
      const mdm = db.enrolledDevices.find(m => m.contractId === contract.id);
      const disputeTicket = db.tickets.find(t => t.contractId === contract.id && t.restrictionFreezeActive && t.status !== 'CLOSED');

      if (mdm && !disputeTicket && db.settings.autoEscalateRestrictions) {
        if (diffDays >= db.settings.overdueThresholdDaysForRestriction && mdm.managementState !== 'RESTRICTED_MODE') {
          mdm.managementState = 'RESTRICTED_MODE';
          mdm.activePolicy.appRestrictionsActive = true;
          mdm.activePolicy.paymentBannerEnabled = true;
          mdm.activePolicy.lockScreenMessage = `Wizard Finance Restricted Mode: Installment overdue by ${diffDays} days. Emergency calls (112) & Support (${db.settings.supportPhone}) remain accessible.`;
          policyEscalations++;
        } else if (diffDays >= db.settings.overdueThresholdDaysForBanner && mdm.managementState === 'NORMAL') {
          mdm.managementState = 'REMINDER_BANNER';
          mdm.activePolicy.paymentBannerEnabled = true;
          mdm.activePolicy.lockScreenMessage = `Wizard Finance: Payment overdue for Contract ${contract.contractId}. Tap to pay now.`;
          policyEscalations++;
        }
      }
    } else {
      if (contract.contractStatus === 'OVERDUE') {
        contract.contractStatus = 'ACTIVE';
        contract.daysOverdue = 0;
      }
    }
  });

  results.push(`Evaluated contracts: updated ${updatedOverdueCount} overdue status.`);
  if (policyEscalations > 0) {
    results.push(`Escalated ${policyEscalations} device policy restrictions.`);
  }

  res.json({
    success: true,
    message: 'Background worker completed execution.',
    details: results,
    timestamp: new Date().toISOString(),
  });
});

export default router;
