import express from 'express';
import { db } from '../db';
import { Device, DeviceStockStatus } from '../../src/types';

const router = express.Router();

// List inventory devices
router.get('/', (req, res) => {
  const { brand, status, search } = req.query;
  let items = [...db.devices];

  if (status && status !== 'ALL') {
    items = items.filter(d => d.stockStatus === status);
  }

  if (brand && brand !== 'ALL') {
    items = items.filter(d => d.brand.toLowerCase() === (brand as string).toLowerCase());
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    items = items.filter(
      d =>
        d.brand.toLowerCase().includes(q) ||
        d.model.toLowerCase().includes(q) ||
        d.deviceId.toLowerCase().includes(q) ||
        d.imei1.includes(q) ||
        d.serialNumber.toLowerCase().includes(q)
    );
  }

  res.json({ success: true, count: items.length, devices: items });
});

// Add new phone to inventory
router.post('/', (req, res) => {
  const {
    brand,
    model,
    imei1,
    imei2,
    serialNumber,
    color,
    storage,
    ram,
    purchasePrice,
    financingPrice,
    cashPrice,
    supplier,
  } = req.body;

  if (!brand || !model || !imei1 || !purchasePrice || !financingPrice) {
    return res.status(400).json({
      success: false,
      error: 'Brand, model, primary IMEI, purchase price, and financing price are required.',
    });
  }

  const deviceId = `WFD-${8000 + db.devices.length + 1}`;
  const newDevice: Device = {
    id: `dev-${Date.now()}`,
    deviceId,
    brand,
    model,
    imei1,
    imei2: imei2 || '',
    serialNumber: serialNumber || `SN-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    color: color || 'Black',
    storage: storage || '128GB',
    ram: ram || '8GB',
    purchasePrice: Number(purchasePrice),
    financingPrice: Number(financingPrice),
    cashPrice: Number(cashPrice) || Number(purchasePrice) * 1.15,
    supplier: supplier || 'Authorized Direct Distributor',
    stockStatus: 'IN_STOCK',
    createdAt: new Date().toISOString(),
  };

  db.devices.unshift(newDevice);

  db.addAuditLog(
    { id: 'usr-1', name: 'Chief Babatunde Adeyemi', role: 'SUPER_ADMIN' },
    'DEVICE_ENROLLED',
    `Device ${newDevice.brand} ${newDevice.model} (${newDevice.deviceId})`,
    `Registered new phone in inventory. IMEI: ${imei1.substring(0, 4)}********${imei1.substring(imei1.length - 3)}`
  );

  res.json({ success: true, device: newDevice });
});

// Update stock status or details
router.patch('/:id', (req, res) => {
  const { id } = req.params;
  const device = db.devices.find(d => d.id === id);
  if (!device) {
    return res.status(404).json({ success: false, error: 'Device not found' });
  }

  Object.assign(device, req.body);
  res.json({ success: true, device });
});

export default router;
