const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

function loadTokens() {
  return JSON.parse(fs.readFileSync(path.join(__dirname, '../data/tokens.json'), 'utf-8'));
}

// GET /ports/getAllTokens
router.get('/getAllTokens', (req, res) => {
  const { page = 1, pageSize = 13 } = req.query;
  const tokens = loadTokens();
  const safePage = Math.max(Number(page) || 1, 1);
  const safeSize = Math.min(Math.max(Number(pageSize) || 13, 1), 100);
  const start = (safePage - 1) * safeSize;
  const items = tokens.slice(start, start + safeSize);

  res.json({
    tokens: items,
    data: items,
    totalCount: tokens.length,
    currentPage: safePage,
    totalPages: Math.ceil(tokens.length / safeSize) || 1,
    nextCursor: start + safeSize < tokens.length ? String(start + safeSize) : null,
  });
});

// GET /ports/getAllTokensWithoutLiquidity
router.get('/getAllTokensWithoutLiquidity', (req, res) => {
  const tokens = loadTokens();
  const filtered = tokens.filter(t => t.progressDex < 10);
  res.json(filtered);
});

// GET /ports/getTotalVolume
router.get('/getTotalVolume', (req, res) => {
  const tokens = loadTokens();
  const totalVolume = tokens.reduce((sum, t) => sum + (t.volume24h || 0), 0);
  res.json({ totalVolume });
});

// GET /ports/getVolumeRange
router.get('/getVolumeRange', (req, res) => {
  const { hours = 24 } = req.query;
  const tokens = loadTokens();
  // Mock: scale volume by hours ratio
  const factor = Math.min(Number(hours) || 24, 720) / 24;
  const totalVolume = tokens.reduce((sum, t) => sum + (t.volume24h || 0), 0) * factor;
  res.json({ totalVolume: Math.floor(totalVolume) });
});

// GET /ports/getTotalTokenCount
router.get('/getTotalTokenCount', (req, res) => {
  const tokens = loadTokens();
  res.json({ totalTokens: tokens.length });
});

// GET /ports/getRecentTokens
router.get('/getRecentTokens', (req, res) => {
  const { page = 1, pageSize = 20, hours = 24 } = req.query;
  const tokens = loadTokens();

  const cutoff = Date.now() - (Number(hours) || 24) * 3600000;
  const recent = tokens.filter(t => new Date(t.createdAt).getTime() > cutoff);

  const safePage = Math.max(Number(page) || 1, 1);
  const safeSize = Math.min(Math.max(Number(pageSize) || 20, 1), 100);
  const start = (safePage - 1) * safeSize;
  const items = recent.slice(start, start + safeSize);

  res.json({
    tokens: items,
    data: items,
    totalCount: recent.length,
    currentPage: safePage,
    totalPages: Math.ceil(recent.length / safeSize) || 1,
    nextCursor: start + safeSize < recent.length ? String(start + safeSize) : null,
  });
});

module.exports = router;
