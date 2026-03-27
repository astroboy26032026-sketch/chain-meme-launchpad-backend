const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

function loadTokens() {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, '../data/tokens.json'), 'utf-8'));
  } catch {
    return [];
  }
}

function saveTokens(tokens) {
  fs.writeFileSync(path.join(__dirname, '../data/tokens.json'), JSON.stringify(tokens, null, 2));
}

// GET /token/search
router.get('/search', (req, res) => {
  const { q, category, includeNsfw, mcapMin, mcapMax, volMin, volMax, limit = 20, cursor } = req.query;
  let tokens = loadTokens();

  // Filter NSFW
  if (includeNsfw !== 'true') {
    tokens = tokens.filter(t => !t.isNSFW);
  }

  // Search query
  if (q) {
    const query = q.toLowerCase();
    tokens = tokens.filter(t =>
      t.name.toLowerCase().includes(query) ||
      t.symbol.toLowerCase().includes(query) ||
      t.address.toLowerCase().includes(query)
    );
  }

  // Category filter
  if (category && category !== 'all') {
    switch (category) {
      case 'trending':
        tokens.sort((a, b) => b.volume24h - a.volume24h);
        break;
      case 'marketcap':
        tokens.sort((a, b) => b.marketCap - a.marketCap);
        break;
      case 'new':
        tokens.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'finalized':
        tokens = tokens.filter(t => t.status === 'GRADUATED');
        break;
      case 'pre-active':
        tokens = tokens.filter(t => t.status === 'ACTIVE' && t.progressDex < 50);
        break;
    }
  }

  // Market cap filter
  if (mcapMin) tokens = tokens.filter(t => t.marketCap >= Number(mcapMin));
  if (mcapMax) tokens = tokens.filter(t => t.marketCap <= Number(mcapMax));

  // Volume filter
  if (volMin) tokens = tokens.filter(t => (t.volume24h || 0) >= Number(volMin));
  if (volMax) tokens = tokens.filter(t => (t.volume24h || 0) <= Number(volMax));

  // Cursor-based pagination
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 50);
  let startIndex = 0;
  if (cursor) {
    startIndex = tokens.findIndex(t => t.id === cursor);
    if (startIndex === -1) startIndex = 0;
    else startIndex += 1;
  }

  const items = tokens.slice(startIndex, startIndex + safeLimit);
  const hasMore = startIndex + safeLimit < tokens.length;

  res.json({
    items,
    nextCursor: hasMore ? items[items.length - 1]?.id || null : null,
  });
});

// GET /token/info
router.get('/info', (req, res) => {
  const { address } = req.query;
  if (!address) return res.status(400).json({ error: 'address is required' });

  const tokens = loadTokens();
  const token = tokens.find(t => t.address === address);
  if (!token) return res.status(404).json({ error: 'Token not found' });

  res.json({
    address: token.address,
    name: token.name,
    symbol: token.symbol,
    logo: token.logo,
    description: token.description,
    creatorAddress: token.creatorAddress,
    marketCap: token.marketCap,
    supply: 1000000000,
    liquidity: token.marketCap * 0.3,
    volume24h: token.volume24h || 0,
    holders: Math.floor(Math.random() * 5000) + 100,
    createdAt: token.createdAt,
    bondingCurveStatus: token.status || 'ACTIVE',
    progressDex: token.progressDex || 50,
  });
});

// GET /token/price
router.get('/price', (req, res) => {
  const { address, timeframe = '5m' } = req.query;
  if (!address) return res.status(400).json({ error: 'address is required' });

  const tokens = loadTokens();
  const token = tokens.find(t => t.address === address);
  if (!token) return res.status(404).json({ error: 'Token not found' });

  const basePrice = Number(token.priceUsd) || 0.001;
  const isGraduated = token.status === 'GRADUATED';

  // Generate realistic chart data with multiple points per candle bucket
  const chart = [];
  const now = Date.now();
  const candleCounts = { '1m': 60, '5m': 60, '15m': 48, '1h': 24, '4h': 24, '1d': 30 };
  const stepMs = { '1m': 60000, '5m': 300000, '15m': 900000, '1h': 3600000, '4h': 14400000, '1d': 86400000 };
  const candleCount = candleCounts[timeframe] || 60;
  const step = stepMs[timeframe] || 300000;
  const pointsPerCandle = 4; // generate multiple points per bucket so buildOhlcv creates proper OHLC

  // Use seeded walk so price is continuous (not random jumps)
  let price = basePrice * (0.7 + Math.random() * 0.3); // start from a lower base
  const volatility = 0.02; // 2% per step

  for (let i = candleCount; i >= 0; i--) {
    const candleStart = now - i * step;
    for (let j = 0; j < pointsPerCandle; j++) {
      // Random walk: price changes continuously
      const change = (Math.random() - 0.48) * volatility; // slight upward bias
      price = price * (1 + change);
      price = Math.max(price, basePrice * 0.1); // floor at 10% of base

      const pointTime = candleStart + (j * step) / pointsPerCandle;
      chart.push({
        timestamp: new Date(pointTime).toISOString(),
        price: +price.toPrecision(8),
      });
    }
  }

  res.json({
    tokenAddress: address,
    price: basePrice,
    priceSource: isGraduated ? 'DEX' : 'CURVE',
    curvePrice: isGraduated ? undefined : basePrice,
    dexPrice: isGraduated ? basePrice : undefined,
    timeframe,
    chart,
  });
});

// GET /token/liquidity
router.get('/liquidity', (req, res) => {
  const { address } = req.query;
  if (!address) return res.status(400).json({ error: 'address is required' });

  const tokens = loadTokens();
  const token = tokens.find(t => t.address === address);
  if (!token) return res.status(404).json({ error: 'Token not found' });

  const isFinished = token.status === 'GRADUATED';

  const events = [];
  for (let i = 0; i < 10; i++) {
    events.push({
      type: Math.random() > 0.5 ? 'BUY' : 'SELL',
      from: `${uuidLike()}`,
      solAmount: +(Math.random() * 5).toFixed(4),
      tokenAmount: Math.floor(Math.random() * 100000),
      price: Number(token.priceUsd) || 0.001,
      timestamp: new Date(Date.now() - i * 600000).toISOString(),
    });
  }

  res.json({
    tokenAddress: address,
    isCurveFinished: isFinished,
    reserveBalance: +(Math.random() * 1000).toFixed(2),
    totalVolume: token.volume24h || 0,
    lpMigration: isFinished
      ? { migrated: true, destinationDex: 'Raydium', lpLockedUntil: '2025-12-31T00:00:00.000Z' }
      : undefined,
    events,
  });
});

// GET /token/trades
router.get('/trades', (req, res) => {
  const { address, limit = 50, cursor } = req.query;
  if (!address) return res.status(400).json({ error: 'address is required' });

  let trades = [];
  try {
    trades = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/trades.json'), 'utf-8'));
  } catch { /* file missing or invalid */ }
  let filtered = trades.filter(t => t.tokenAddress === address);

  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 200);
  const items = filtered.slice(0, safeLimit);

  res.json({
    tokenAddress: address,
    nextCursor: items.length >= safeLimit ? 'next_cursor_mock' : null,
    trades: items,
  });
});

// GET /token/holders
router.get('/holders', (req, res) => {
  const { address, limit = 50, cursor } = req.query;
  if (!address) return res.status(400).json({ error: 'address is required' });

  // Generate mock holders
  const holderCount = Math.floor(Math.random() * 200) + 20;
  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 200);
  const holders = [];

  for (let i = 0; i < Math.min(safeLimit, holderCount); i++) {
    const share = Math.max(0.01, (100 - i * 3) / (i + 1));
    holders.push({
      walletAddress: `${uuidLike()}Mock${i}WalletAddress`,
      balance: Math.floor(Math.random() * 1000000) + 1000,
      percentShare: +share.toFixed(2),
      lastTransaction: new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
    });
  }

  res.json({
    tokenAddress: address,
    totalHolders: holderCount,
    nextCursor: holders.length >= safeLimit ? 'next_cursor_mock' : null,
    holders,
  });
});

// GET /token/addresses
router.get('/addresses', (req, res) => {
  const tokens = loadTokens();
  res.json(tokens.map(t => t.address));
});

// GET /token/by-creator
router.get('/by-creator', (req, res) => {
  const { creator, page = 1, limit = 20 } = req.query;
  if (!creator) return res.status(400).json({ error: 'creator is required' });

  const tokens = loadTokens();
  const filtered = tokens.filter(t => t.creatorAddress === creator);
  const safeLimit = Math.min(Number(limit) || 20, 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const start = (safePage - 1) * safeLimit;
  const items = filtered.slice(start, start + safeLimit);

  res.json({
    tokens: items,
    totalPages: Math.ceil(filtered.length / safeLimit) || 1,
  });
});

function uuidLike() {
  return Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10);
}

module.exports = router;
