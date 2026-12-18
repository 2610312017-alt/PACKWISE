import 'dotenv/config';
import { startServer } from './app.js';

const PORT = Number(process.env.PORT) || 3000;

startServer(PORT).catch((err: unknown) => {
  console.error('Failed to start PackWise server:', err instanceof Error ? err.message : err);
  process.exit(1);
});
