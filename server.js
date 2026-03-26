const express = require('express');
const cors = require('cors');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');

const app = express();
const PORT = process.env.PORT || 3001;

// =====================
// Middleware
// =====================
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:3000'];

app.use(cors({
  origin: ALLOWED_ORIGINS,
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key'],
}));

app.use(express.json({ limit: '10mb' }));

// =====================
// Swagger UI
// =====================
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'CosmoX Mock API - Swagger',
  swaggerOptions: {
    persistAuthorization: true,
    tryItOutEnabled: true,
  },
}));

// Request logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// =====================
// Import routes
// =====================
const authRoutes = require('./routes/auth');
const tokenRoutes = require('./routes/token');
const tradingRoutes = require('./routes/trading');
const chatRoutes = require('./routes/chat');
const pointsRoutes = require('./routes/points');
const rewardRoutes = require('./routes/reward');
const leaderboardRoutes = require('./routes/leaderboard');
const portsRoutes = require('./routes/ports');
const walletRoutes = require('./routes/wallet');
const tokenCreateRoutes = require('./routes/tokenCreate');

// =====================
// Mount routes
// =====================

// Auth
app.use('/auth', authRoutes);

// Token (search, info, price, liquidity, trades, holders, addresses, by-creator)
app.use('/token', tokenRoutes);

// Token creation (draft, finalize, upload-image)
// These are sub-routes under /token but in a separate file for clarity
app.use('/token', tokenCreateRoutes);

// Trading (buy, sell, preview-buy, preview-sell, submit-signature, status)
app.use('/trading', tradingRoutes);

// Chat (messages, write)
app.use('/chat', chatRoutes);

// Points (overview, view, history)
app.use('/points', pointsRoutes);

// Reward (info, claim, convert, marquee, spin-config, spin)
app.use('/reward', rewardRoutes);

// Leaderboard (top, list)
app.use('/leaderboard', leaderboardRoutes);

// Legacy ports (getAllTokens, getTotalVolume, etc.)
app.use('/ports', portsRoutes);

// Wallet (transactions)
app.use('/wallet', walletRoutes);

// API v1 routes (prepare-mint, confirm)
app.use('/api/v1/tokens', tokenCreateRoutes);

// =====================
// IPFS upload (standalone)
// =====================
app.post('/upload-to-ipfs', (req, res) => {
  const { v4: uuidv4 } = require('uuid');
  const hash = uuidv4().slice(0, 16);
  res.json({
    ipfsUri: `ipfs://Qm${hash}MockHash`,
    url: `https://api.dicebear.com/7.x/identicon/svg?seed=${hash}&backgroundColor=7c3aed`,
  });
});

// =====================
// Health check
// =====================
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// =====================
// 404 handler
// =====================
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found', path: req.originalUrl });
});

// =====================
// Error handler
// =====================
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

// =====================
// Start server
// =====================
app.listen(PORT, () => {
  console.log('');
  console.log('='.repeat(55));
  console.log('  CosmoX - Mock API Server');
  console.log('='.repeat(55));
  console.log(`  Server running at: http://localhost:${PORT}`);
  console.log(`  Swagger UI:        http://localhost:${PORT}/api-docs`);
  console.log(`  Health check:      http://localhost:${PORT}/health`);
  console.log('');
  console.log('  Available endpoints:');
  console.log('  ─────────────────────────────────────');
  console.log('  AUTH:');
  console.log('    POST /auth/wallet/challenge');
  console.log('    POST /auth/wallet/login');
  console.log('    GET  /auth/me');
  console.log('    POST /auth/refresh');
  console.log('    POST /auth/logout');
  console.log('');
  console.log('  TOKEN:');
  console.log('    GET  /token/search');
  console.log('    GET  /token/info');
  console.log('    GET  /token/price');
  console.log('    GET  /token/liquidity');
  console.log('    GET  /token/trades');
  console.log('    GET  /token/holders');
  console.log('    GET  /token/addresses');
  console.log('    GET  /token/by-creator');
  console.log('');
  console.log('  TOKEN CREATE:');
  console.log('    POST /token/upload-image');
  console.log('    POST /token/create/draft');
  console.log('    POST /token/create/preview-buy');
  console.log('    POST /token/create/finalize');
  console.log('    POST /api/v1/tokens/prepare-mint');
  console.log('    POST /api/v1/tokens/confirm');
  console.log('');
  console.log('  TRADING:');
  console.log('    POST /trading/buy');
  console.log('    POST /trading/sell');
  console.log('    POST /trading/preview-buy');
  console.log('    POST /trading/preview-sell');
  console.log('    POST /trading/submit-signature/:id');
  console.log('    GET  /trading/status/:id');
  console.log('');
  console.log('  CHAT:');
  console.log('    GET  /chat/messages');
  console.log('    POST /chat/write');
  console.log('');
  console.log('  POINTS:');
  console.log('    GET  /points/overview');
  console.log('    GET  /points/view');
  console.log('    GET  /points/history');
  console.log('');
  console.log('  REWARD:');
  console.log('    GET  /reward/info');
  console.log('    POST /reward/claim');
  console.log('    POST /reward/convert');
  console.log('    GET  /reward/marquee');
  console.log('    GET  /reward/spin-config');
  console.log('    POST /reward/spin');
  console.log('');
  console.log('  LEADERBOARD:');
  console.log('    GET  /leaderboard/top');
  console.log('    GET  /leaderboard/list');
  console.log('');
  console.log('  LEGACY PORTS:');
  console.log('    GET  /ports/getAllTokens');
  console.log('    GET  /ports/getAllTokensWithoutLiquidity');
  console.log('    GET  /ports/getTotalVolume');
  console.log('    GET  /ports/getVolumeRange');
  console.log('    GET  /ports/getTotalTokenCount');
  console.log('    GET  /ports/getRecentTokens');
  console.log('');
  console.log('  WALLET:');
  console.log('    GET  /wallet/transactions');
  console.log('');
  console.log('  OTHER:');
  console.log('    POST /upload-to-ipfs');
  console.log('    GET  /health');
  console.log('='.repeat(55));
  console.log('');
});
