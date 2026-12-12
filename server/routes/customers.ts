import express from 'express';
import { db } from '../db';
import { Customer } from '../../src/types';

const router = express.Router();

// List customers with search and filters
router.get('/', (req, res) => {
  const { search, status } = req.query;
  let filtered = [...db.customers];

  if (status && status !== 'ALL') {
    filtered = filtered.filter(c => c.status === status);
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      c =>
        c.fullName.toLowerCase().includes(q) ||
        c.phoneNumber.includes(q) ||
        c.customerId.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.identificationNumber.includes(q)
    );
  }

  res.json({ success: true, count: filtered.length, customers: filtered });
});

// Get single customer details with full 360 profile
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const customer = db.customers.find(c => c.id === id || c.customerId === id);
  if (!customer) {
    return res.status(404).json({ success: false, error: 'Customer not found' });
  }

  const contracts = db.contracts.filter(ct => ct.customerId === customer.id);
  const payments = db.payments.filter(p => p.customerId === customer.id);
  const enrolledDevices = db.enrolledDevices.filter(d => d.customerId === customer.id);
  const tickets = db.tickets.filter(t => t.customerId === customer.id);
  const notifications = db.notifications.filter(n => n.customerId === customer.id);
  const auditLogs = db.auditLogs.filter(a => a.targetEntity.includes(customer.fullName) || a.targetEntity.includes(customer.customerId));

  // Compute total financial metrics for this customer
  const totalFinanced = contracts.reduce((sum, c) => sum + c.financingPrice, 0);
  const totalPaid = contracts.reduce((sum, c) => sum + c.amountPaid, 0);
  const totalOutstanding = contracts.reduce((sum, c) => sum + c.outstandingBalance, 0);

  res.json({
    success: true,
    customer,
    stats: {
      totalContracts: contracts.length,
      totalFinanced,
      totalPaid,
      totalOutstanding,
    },
    contracts,
    payments,
    enrolledDevices,
    tickets,
    notifications,
    auditLogs,
  });
});

// Create new customer
router.post('/', (req, res) => {
  const {
    fullName,
    phoneNumber,
    email,
    address,
    state,
    lga,
    identificationType,
    identificationNumber,
    emergencyContactName,
    emergencyContactPhone,
    emergencyContactRelationship,
    notes,
  } = req.body;

  if (!fullName || !phoneNumber || !identificationNumber) {
    return res.status(400).json({
      success: false,
      error: 'Full name, phone number, and identification number are required for Nigerian KYC compliance.',
    });
  }

  const customerId = `WFC-${10000 + db.customers.length + 1}`;
  const newCustomer: Customer = {
    id: `cust-${Date.now()}`,
    customerId,
    fullName,
    phoneNumber,
    email: email || '',
    address: address || '',
    state: state || 'Lagos',
    lga: lga || '',
    identificationType: identificationType || 'NIN',
    identificationNumber,
    emergencyContactName: emergencyContactName || '',
    emergencyContactPhone: emergencyContactPhone || '',
    emergencyContactRelationship: emergencyContactRelationship || '',
    status: 'ACTIVE',
    registrationDate: new Date().toISOString(),
    notes: notes || '',
  };

  db.customers.unshift(newCustomer);

  db.addAuditLog(
    { id: 'usr-1', name: 'Chief Babatunde Adeyemi', role: 'SUPER_ADMIN' },
    'CUSTOMER_CREATED',
    `Customer ${newCustomer.fullName} (${newCustomer.customerId})`,
    `Registered new customer with ID type ${identificationType || 'NIN'}.`
  );

  res.json({ success: true, customer: newCustomer });
});

// Update customer
router.patch('/:id', (req, res) => {
  const { id } = req.params;
  const customer = db.customers.find(c => c.id === id);
  if (!customer) {
    return res.status(404).json({ success: false, error: 'Customer not found' });
  }

  Object.assign(customer, req.body);

  db.addAuditLog(
    { id: 'usr-1', name: 'Chief Babatunde Adeyemi', role: 'SUPER_ADMIN' },
    'CUSTOMER_UPDATED',
    `Customer ${customer.fullName} (${customer.customerId})`,
    `Updated customer profile details.`
  );

  res.json({ success: true, customer });
});

export default router;
