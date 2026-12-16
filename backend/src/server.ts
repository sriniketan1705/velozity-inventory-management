
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { prisma } from './db';
import { errorHandler, notFound } from './middleware/errors';

import auth from './routes/auth';
import products from './routes/products';
import inventory from './routes/inventory';
import suppliers from './routes/suppliers';
import purchases from './routes/purchases';
import orders from './routes/orders';
import dashboard from './routes/dashboard';
import ai from './routes/ai';

const app = express();

app.use(helmet());

// Allowed frontend origins
const allowedOrigins = [
  ...(process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, '')),
  'https://velozity-inventory-management-lovat.vercel.app'
];

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ''))) {
        callback(null, true);
      } else {
        console.error(`CORS blocked origin: ${origin}`);
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

// API rate limiting
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false
  })
);

// Health check
app.get('/health', async (_req, res) => {
  try {
    await prisma.$runCommandRaw({ ping: 1 });

    res.json({
      status: 'ok',
      database: 'connected',
      service: 'Velozity Inventory API'
    });
  } catch {
    res.status(503).json({
      status: 'degraded',
      database: 'unavailable'
    });
  }
});

// API routes
app.use('/api/auth', auth);
app.use('/api/products', products);
app.use('/api/inventory', inventory);
app.use('/api/suppliers', suppliers);
app.use('/api/purchases', purchases);
app.use('/api/orders', orders);
app.use('/api/dashboard', dashboard);
app.use('/api/ai', ai);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
const port = Number(process.env.PORT || 4000);

app.listen(port, () => {
  console.log(`Velozity API running on port ${port}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
