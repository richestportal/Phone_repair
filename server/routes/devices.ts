import express from 'express';
import { db } from '../db';
import { EnrolledDeviceMDM, DeviceManagementState } from '../../src/types';

const router = express.Router();

// List all managed devices
router.get('/', (req, res) => {
  const { status, state, search } = req.query;
  let list = [...db.enrolledDevices];

  if (status && status !== 'ALL') {
    list = list.filter(d => d.enrollmentStatus === status);
  }

  if (state && state !== 'ALL') {
    list = list.filter(d => d.managementState === state);
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    list = list.filter(
      d =>
        d.deviceManagementId.toLowerCase().includes(q) ||
        d.hardwareSerial.toLowerCase().includes(q) ||
        d.contractId.toLowerCase().includes(q)
    );
  }

  // Enrich with device details and customer details
  const enriched = list.map(mdm => {
    const device = db.devices.find(d => d.id === mdm.deviceId);
    const customer = db.customers.find(c => c.id === mdm.customerId);
    const contract = db.contracts.find(ct => ct.id === mdm.contractId);
    return {
      ...mdm,
      deviceModel: device ? `${device.brand} ${device.model}` : 'Unknown Device',
      deviceImei: device ? device.imei1 : 'Unknown',
      customerName: customer ? customer.fullName : 'Unassigned',
      customerPhone: customer ? customer.phoneNumber : '',
      contractStatus: contract ? contract.contractStatus : 'UNKNOWN',
      outstandingBalance: contract ? contract.outstandingBalance : 0,
      daysOverdue: contract ? contract.daysOverdue : 0,
    };
  });

  res.json({ success: true, count: enriched.length, devices: enriched });
});

// Get single managed device details
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const mdm = db.enrolledDevices.find(d => d.id === id || d.deviceManagementId === id);
  if (!mdm) {
    return res.status(404).json({ success: false, error: 'Device not found in management registry.' });
  }

  const device = db.devices.find(d => d.id === mdm.deviceId);
  const customer = db.customers.find(c => c.id === mdm.customerId);
  const contract = db.contracts.find(ct => ct.id === mdm.contractId);

  res.json({
    success: true,
    mdm,
    device,
    customer,
    contract,
  });
});

// Generate Android Enterprise Provisioning QR Code Payload (Standard DPC schema)
router.get('/:id/qr-payload', (req, res) => {
  const { id } = req.params;
  const mdm = db.enrolledDevices.find(d => d.id === id || d.deviceManagementId === id);
  if (!mdm) {
    return res.status(404).json({ success: false, error: 'Managed device record not found' });
  }

  const contract = db.contracts.find(c => c.id === mdm.contractId);
  const customer = db.customers.find(c => c.id === mdm.customerId);

  // Standard Android Enterprise DPC Provisioning JSON Bundle
  const androidEnterprisePayload = {
    'android.app.extra.PROVISIONING_DEVICE_ADMIN_COMPONENT_NAME': 'ng.wizardfinance.dpc/.receivers.DeviceAdminReceiver',
    'android.app.extra.PROVISIONING_DEVICE_ADMIN_PACKAGE_DOWNLOAD_LOCATION': 'https://dl.wizardfinance.ng/apk/wizard-dpc-v2.4.1.apk',
    'android.app.extra.PROVISIONING_DEVICE_ADMIN_PACKAGE_CHECKSUM': '8f4c2810a4e72819bcda83920147ae9481920184719284719284719283749281',
    'android.app.extra.PROVISIONING_ADMIN_EXTRAS_BUNDLE': {
      serverUrl: 'https://api.wizardfinance.ng',
      deviceManagementId: mdm.deviceManagementId,
      enrollmentToken: mdm.enrollmentToken,
      contractId: contract ? contract.contractId : '',
      customerName: customer ? customer.fullName : '',
      shopName: db.settings.companyName,
      supportPhone: db.settings.supportPhone,
      emergencyDialer: db.settings.emergencyDialerNumber,
      privacyDisclosureVersion: '2026.1-NG-NDPR',
    },
    'android.app.extra.PROVISIONING_LEAVE_ALL_SYSTEM_APPS_ENABLED': true,
    'android.app.extra.PROVISIONING_SKIP_ENCRYPTION': false,
  };

  res.json({
    success: true,
    deviceManagementId: mdm.deviceManagementId,
    provisioningPayload: androidEnterprisePayload,
    payloadString: JSON.stringify(androidEnterprisePayload),
  });
});

// Secure Device Check-in (Heartbeat from Android Companion App / DPC)
router.post('/:id/check-in', (req, res) => {
  const { id } = req.params;
  const { batteryLevel, agentVersion, androidOsVersion, isCompliant } = req.body;

  const mdm = db.enrolledDevices.find(d => d.id === id || d.deviceManagementId === id);
  if (!mdm) {
    return res.status(404).json({ success: false, error: 'Device not enrolled.' });
  }

  // Update Telemetry
  mdm.isOnline = true;
  mdm.lastCheckInTimestamp = new Date().toISOString();
  if (batteryLevel !== undefined) mdm.batteryLevel = Number(batteryLevel);
  if (agentVersion) mdm.agentVersion = agentVersion;
  if (androidOsVersion) mdm.androidOsVersion = androidOsVersion;
  if (isCompliant !== undefined) mdm.isCompliant = Boolean(isCompliant);

  // Return current active policy to the Android agent
  const contract = db.contracts.find(c => c.id === mdm.contractId);

  res.json({
    success: true,
    message: 'Check-in successful. Policy synchronized.',
    timestamp: mdm.lastCheckInTimestamp,
    managementState: mdm.managementState,
    policy: mdm.activePolicy,
    contractStatus: contract ? contract.contractStatus : 'ACTIVE',
    outstandingBalance: contract ? contract.outstandingBalance : 0,
    daysOverdue: contract ? contract.daysOverdue : 0,
    supportPhone: db.settings.supportPhone,
    emergencyDialerNumber: db.settings.emergencyDialerNumber,
  });
});

// Remote Command Center (Send Push Reminder, Trigger Sync, Toggle Restriction, Release)
router.post('/:id/command', (req, res) => {
  const { id } = req.params;
  const { command, reason, customMessage, actorId, actorName, actorRole } = req.body;

  const mdm = db.enrolledDevices.find(d => d.id === id || d.deviceManagementId === id);
  if (!mdm) {
    return res.status(404).json({ success: false, error: 'Device not found.' });
  }

  const device = db.devices.find(d => d.id === mdm.deviceId);
  const customer = db.customers.find(c => c.id === mdm.customerId);
  const contract = db.contracts.find(c => c.id === mdm.contractId);

  const actor = {
    id: actorId || 'usr-2',
    name: actorName || 'Admin Operator',
    role: (actorRole as any) || 'ADMIN',
  };

  let actionResult = '';

  switch (command) {
    case 'SEND_REMINDER_PUSH': {
      const msg = customMessage || `Wizard Finance Reminder: Your phone installment is due. Contract: ${contract?.contractId || mdm.contractId}.`;
      if (customer) {
        db.notifications.unshift({
          id: `notif-${Date.now()}`,
          customerId: customer.id,
          customerName: customer.fullName,
          customerPhone: customer.phoneNumber,
          contractId: contract?.id,
          type: 'PAYMENT_REMINDER',
          channel: 'PUSH_FCM',
          title: 'Installment Reminder',
          message: msg,
          status: 'DELIVERED',
          sentAt: new Date().toISOString(),
        });
      }
      actionResult = 'Push notification dispatched via FCM.';
      db.addAuditLog(actor, 'NOTIFICATION_SENT', `Device ${mdm.deviceManagementId}`, `Sent push reminder: "${msg}". Reason: ${reason || 'Manual reminder'}`);
      break;
    }

    case 'ENABLE_BANNER': {
      mdm.managementState = 'REMINDER_BANNER';
      mdm.activePolicy.paymentBannerEnabled = true;
      mdm.activePolicy.lockScreenMessage = customMessage || `Wizard Finance: Payment overdue for Contract ${contract?.contractId}. Please pay to avoid service restrictions.`;
      mdm.activePolicy.restrictionReason = reason || 'Payment reminder';
      actionResult = 'Payment reminder banner activated on device lock screen.';
      db.addAuditLog(actor, 'DEVICE_POLICY_CHANGED', `Device ${mdm.deviceManagementId}`, `Enabled payment banner overlay. Message: "${mdm.activePolicy.lockScreenMessage}"`);
      break;
    }

    case 'ENABLE_RESTRICTIONS': {
      // Check if dispute freeze is active
      const disputeTicket = db.tickets.find(t => t.contractId === mdm.contractId && t.restrictionFreezeActive && t.status !== 'CLOSED');
      if (disputeTicket) {
        return res.status(400).json({
          success: false,
          error: `Cannot apply restrictions: Dispute ticket #${disputeTicket.ticketNumber} is active with restriction freeze enabled.`,
        });
      }

      mdm.managementState = 'RESTRICTED_MODE';
      mdm.activePolicy.paymentBannerEnabled = true;
      mdm.activePolicy.appRestrictionsActive = true;
      mdm.activePolicy.lockScreenMessage = customMessage || `Wizard Finance Restricted Mode: Device restricted due to overdue payments. Emergency dialer (112) & Support helpline (${db.settings.supportPhone}) are always available.`;
      mdm.activePolicy.restrictionReason = reason || 'Installment severely overdue per financing agreement';
      actionResult = 'Restricted mode activated per financing agreement.';
      db.addAuditLog(actor, 'DEVICE_POLICY_CHANGED', `Device ${mdm.deviceManagementId}`, `Enabled restricted mode. Emergency dialer remains open. Reason: ${reason || 'Overdue payment'}`);
      break;
    }

    case 'RESTORE_NORMAL': {
      mdm.managementState = 'NORMAL';
      mdm.activePolicy.paymentBannerEnabled = false;
      mdm.activePolicy.appRestrictionsActive = false;
      mdm.activePolicy.lockScreenMessage = undefined;
      mdm.activePolicy.restrictionReason = undefined;
      actionResult = 'Normal operation state restored.';
      db.addAuditLog(actor, 'DEVICE_POLICY_CHANGED', `Device ${mdm.deviceManagementId}`, `Restored normal operational state.`);
      break;
    }

    case 'RELEASE_DEVICE': {
      mdm.managementState = 'RELEASED';
      mdm.enrollmentStatus = 'UNENROLLED';
      mdm.activePolicy.paymentBannerEnabled = false;
      mdm.activePolicy.appRestrictionsActive = false;
      mdm.activePolicy.lockScreenMessage = 'Financing Completed! Device Fully Released.';
      if (device) device.stockStatus = 'PAID_OFF';
      actionResult = 'Device permanently released from management.';
      db.addAuditLog(actor, 'DEVICE_RELEASED', `Device ${mdm.deviceManagementId} (${device?.model})`, `Device permanently unenrolled and released from DPC management.`);
      break;
    }

    case 'REQUEST_SYNC': {
      mdm.isOnline = true;
      mdm.lastCheckInTimestamp = new Date().toISOString();
      actionResult = 'Sync heartbeat ping received and acknowledged.';
      db.addAuditLog(actor, 'DEVICE_COMMAND_SENT', `Device ${mdm.deviceManagementId}`, `Triggered policy synchronization.`);
      break;
    }

    default:
      return res.status(400).json({ success: false, error: `Unknown command: ${command}` });
  }

  res.json({
    success: true,
    message: actionResult,
    mdm,
  });
});

export default router;
