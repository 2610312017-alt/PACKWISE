import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import expressLayouts from 'express-ejs-layouts';
import { initDatabase } from './src/models/index.js';
import pageRoutes from './src/routes/pages.js';
import apiRoutes from './src/routes/api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    next();
  });

  app.use(express.json({ limit: '512kb' }));
  app.use(express.urlencoded({ extended: true, limit: '256kb' }));

  // EJS template engine with layout.ejs inheritance
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));
  app.use(expressLayouts);
  app.set('layout', 'layouts/layout');

  // Static assets (CSS, shared ESM OOP/algorithm JS, SVGs)
  app.use(express.static(path.join(__dirname, 'public')));

  // Routes
  app.use('/api', apiRoutes);
  app.use('/', pageRoutes);

  // 404 handler
  app.use((req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'Endpoint not found' });
    }
    res.status(404).redirect('/');
  });

  // Error handler (never leaks internal stack traces)
  app.use((err, req, res, _next) => {
    const status = Number(err.status) || 500;
    console.error('[PackWise Error]', err.message);
    if (req.path.startsWith('/api/')) {
      return res.status(status).json({ error: status >= 500 ? 'Internal server error' : err.message });
    }
    res.status(status).send('Something went wrong while loading PackWise. Please return to the home page.');
  });

  return app;
}

export async function startServer(port = Number(process.env.PORT) || 3000) {
  await initDatabase();
  const app = createApp();
  return new Promise((resolve, reject) => {
    const server = app.listen(port, '0.0.0.0');
    const onError = (err) => {
      if (err && err.code === 'EADDRINUSE') {
        reject(new Error(`Port ${port} is already in use. Stop the other process or set a different PORT in .env.`));
        return;
      }
      reject(err);
    };
    server.once('error', onError);
    server.once('listening', () => {
      server.off('error', onError);
      const addr = server.address();
      const activePort = typeof addr === 'object' && addr ? addr.port : port;
      console.log(`PackWise: The Packing Depot running at http://localhost:${activePort}`);
      resolve(server);
    });
  });
}

function isDirectExecution() {
  if (!process.argv[1]) return false;
  const entry = path.resolve(process.argv[1]);
  return process.platform === 'win32'
    ? entry.toLowerCase() === __filename.toLowerCase()
    : entry === __filename;
}

// Allow direct `node app.js` execution for standard academic submission
if (isDirectExecution()) {
  startServer().catch((err) => {
    console.error('Failed to start PackWise:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
