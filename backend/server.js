import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './src/config/db.js';
import { initOllama } from './src/config/ollama.js';

// Routes
import authRoutes from './src/routes/auth.js';
import branchRoutes from './src/routes/branch.js';
import productRoutes from './src/routes/product.js';
import orderRoutes from './src/routes/order.js';
import inventoryRoutes from './src/routes/inventory.js';
import deliveryRoutes from './src/routes/delivery.js';
import customerRoutes from './src/routes/customer.js';
import aiRoutes from './src/routes/ai.js';
import employeeRoutes from './src/routes/employee.js';
import categoryRoutes from './src/routes/category.js';
import reviewRoutes from './src/routes/review.js';
import branchIntelligenceRoutes from './src/routes/branchIntelligence.js';
import billRoutes from './src/routes/bill.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

// Socket.IO Setup
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Middleware
app.use(helmet());
app.use(compression());
app.use(morgan('dev'));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Attach io to request
app.use((req, _res, next) => {
  req.io = io;
  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/branch-intelligence', branchIntelligenceRoutes);
app.use('/api/bills', billRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString(), service: 'MA Cake Platform API' });
});

// Error Handler
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// Socket.IO Events
io.on('connection', (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);

  socket.on('join-branch', (branchId) => {
    socket.join(`branch-${branchId}`);
    console.log(`Socket joined branch-${branchId}`);
  });

  socket.on('join-delivery', (deliveryId) => {
    socket.join(`delivery-${deliveryId}`);
  });

  socket.on('join-customer', (customerId) => {
    socket.join(`customer-${customerId}`);
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Client disconnected: ${socket.id}`);
  });
});

// Start
const PORT = process.env.PORT || 5001;

const start = async () => {
  await connectDB();
  await initOllama();
  server.listen(PORT, () => {
    console.log(`\n🎂 MA Cake Platform API running on port ${PORT}`);
    console.log(`🤖 AI/RAG with Ollama enabled`);
    console.log(`📡 Socket.IO ready\n`);
  });
};

start();
