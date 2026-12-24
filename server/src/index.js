import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { seedIfEmpty } from './utils/seed.js';
import app from './app.js';

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  // Sample data is opt-in only; real accounts are created through /api/auth/register.
  if (process.env.AUTO_SEED === 'true') {
    await seedIfEmpty();
  }

  const server = app.listen(PORT, () => {
    console.log(`\n  OpenSeat API  →  http://localhost:${PORT}/api/health\n`);
  });

  const shutdown = async (signal) => {
    console.log(`\n[api] ${signal} received, shutting down…`);
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((err) => {
  console.error('[api] failed to start', err);
  process.exit(1);
});
