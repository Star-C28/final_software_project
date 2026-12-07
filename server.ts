import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import authRoutes from './server/routes/authRoutes';
import studentRoutes from './server/routes/studentRoutes';
import courseRoutes from './server/routes/courseRoutes';
import semesterRoutes from './server/routes/semesterRoutes';
import resultRoutes from './server/routes/resultRoutes';
import retakeRoutes from './server/routes/retakeRoutes';
import scheduleRoutes from './server/routes/scheduleRoutes';
import notificationRoutes from './server/routes/notificationRoutes';
import { seedDatabase } from './server/db/seedData';
import { connectMongoDB, getIsMongoConnected } from './server/db/mongodb';

function loadLocalEnv() {
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadLocalEnv();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const HOST = '0.0.0.0';

  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  try {
    await connectMongoDB();
  } catch (err) {
    console.warn('MongoDB connection notice:', err);
  }

  try {
    await seedDatabase(false);
  } catch (err) {
    console.error('Error during initial database seed:', err);
  }

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'PUST ResultTrack API',
      database: getIsMongoConnected() ? 'MongoDB' : 'Local Document DB',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/students', studentRoutes);
  app.use('/api/courses', courseRoutes);
  app.use('/api/semesters', semesterRoutes);
  app.use('/api/results', resultRoutes);
  app.use('/api/retakes', retakeRoutes);
  app.use('/api/schedules', scheduleRoutes);
  app.use('/api/notifications', notificationRoutes);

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

  const server = app.listen(PORT, HOST, () => {
    console.log(`\n  PUST ResultTrack is ready!`);
    console.log(`  Local:    http://localhost:${PORT}/`);
    console.log(`  Database: ${getIsMongoConnected() ? 'MongoDB (Connected)' : 'Local Document Store'}\n`);
  });

  server.on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use.`);
    } else {
      console.error('Server error:', err);
    }
  });
}

startServer();
