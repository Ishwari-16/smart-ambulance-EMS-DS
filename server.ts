import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { initializeDatabase } from './backend/config/db.ts';
import { authRouter } from './backend/routes/authRoutes.ts';
import { patientRouter } from './backend/routes/patientRoutes.ts';
import { emergencyRouter } from './backend/routes/emergencyRoutes.ts';
import { ambulanceRouter } from './backend/routes/ambulanceRoutes.ts';
import { historyRouter } from './backend/routes/historyRoutes.ts';

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

async function startServer(): Promise<void> {
  initializeDatabase();

  const app = express();
  app.set('trust proxy', 1);

  // Strict origin-checked CORS for local dev and hosted preview origins (never wildcard *)
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin) {
      const forwardedHost = typeof req.headers['x-forwarded-host'] === 'string'
        ? req.headers['x-forwarded-host'].split(',')[0].trim()
        : undefined;
      const host = forwardedHost || req.headers.host;
      const appUrlOrigin = (() => {
        try {
          return process.env.APP_URL ? new URL(process.env.APP_URL).origin : null;
        } catch {
          return null;
        }
      })();

      const allowedOrigins = new Set<string>([
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        'http://localhost:5173',
        'http://127.0.0.1:5173',
      ]);
      if (appUrlOrigin) allowedOrigins.add(appUrlOrigin);
      if (host) {
        allowedOrigins.add(`https://${host}`);
        allowedOrigins.add(`http://${host}`);
      }

      if (allowedOrigins.has(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      }
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }

    next();
  });

  app.use(express.json({ limit: '1mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'smart-ambulance-ems', timestamp: new Date().toISOString() });
  });

  // API Routes
  app.use('/api/auth', authRouter);
  app.use('/api/patients', patientRouter);
  app.use('/api/emergencies', emergencyRouter);
  app.use('/api/ambulances', ambulanceRouter);
  app.use('/api', historyRouter);

  // Return JSON 404 for unmatched API routes
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Global error handler
  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Server error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Frontend build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Ambulance & EMS Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
