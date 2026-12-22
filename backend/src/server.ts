import http from 'http';
import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/db';
import { env } from './config/env';
import { seedInitialData } from './services/seed.service';
import { initSocketIO } from './sockets/socket';

async function startServer(): Promise<void> {
  await connectDatabase(env.MONGODB_URI);
  console.log('Connected to MongoDB');

  await seedInitialData();
  console.log('Verified initial seed data');

  const app = createApp();
  const server = http.createServer(app);
  const io = initSocketIO(server);

  server.listen(env.PORT, () => {
    console.log(`EyeROV Equipment Tracker API listening on port ${env.PORT}`);
  });

  const shutdown = async () => {
    console.log('Gracefully shutting down...');
    io.close();
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
