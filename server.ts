import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

// Import Route Handlers
import authRoutes from './server/routes/auth';
import customerRoutes from './server/routes/customers';
import inventoryRoutes from './server/routes/inventory';
import contractRoutes from './server/routes/contracts';
import paymentRoutes from './server/routes/payments';
import deviceRoutes from './server/routes/devices';
import notificationRoutes from './server/routes/notifications';
import supportRoutes from './server/routes/support';
import reportRoutes from './server/routes/reports';
import settingRoutes from './server/routes/settings';
import auditRoutes from './server/routes/audit';
import cronRoutes from './server/routes/cron';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Health and Readiness probes
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'Wizard Phone Finance & MDM Engine', timestamp: new Date().toISOString() });
  });

  app.get('/ready', (req, res) => {
    res.json({ status: 'ready', database: 'connected', mdm: 'active' });
  });

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // REST API Endpoints
  app.use('/api/auth', authRoutes);
  app.use('/api/customers', customerRoutes);
  app.use('/api/inventory', inventoryRoutes);
  app.use('/api/contracts', contractRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/devices', deviceRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/support', supportRoutes);
  app.use('/api/reports', reportRoutes);
  app.use('/api/settings', settingRoutes);
  app.use('/api/audit-logs', auditRoutes);
  app.use('/api/cron', cronRoutes);

  // Vite middleware in development, static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`⚡ Wizard Phone Finance & Device Management running on port ${PORT}`);
  });
}

startServer();
