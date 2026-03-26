const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

function loadTokens() {
  return JSON.parse(fs.readFileSync(path.join(__dirname, '../data/tokens.json'), 'utf-8'));
}

// GET /leaderboard/top
router.get('/top', (req, res) => {
  const { limit = 3 } = req.query;
  const safeLimit = Math.min(Math.max(Number(limit) || 3, 1), 10);
  const tokens = loadTokens();

  const sorted = [...tokens]
    .filter(t => !t.isNSFW)
    .sort((a, b) => b.marketCap - a.marketCap)
    .slice(0, safeLimit);

  const items = sorted.map((t, i) => ({
    rank: i + 1,
    tokenAddress: t.address,
    name: t.name,
    symbol: t.symbol,
    subtitle: t.description?.slice(0, 50),
    creatorAddress: t.creatorAddress,
    marketCap: t.marketCap,
    marketCapChange24h: +(Math.random() * 40 - 10).toFixed(2),
    volume24h: t.volume24h || 0,
    volumeChange24h: +(Math.random() * 60 - 20).toFixed(2),
    createdAt: t.createdAt,
    logo: t.logo,
  }));

  res.json(items);
});

// GET /leaderboard/list
router.get('/list', (req, res) => {
  const { limit = 50, sort = 'marketCap', order = 'desc' } = req.query;
  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 200);
  const tokens = loadTokens();

  let sorted = [...tokens].filter(t => !t.isNSFW);

  // Sort
  const sortKey = sort === 'volume24h' ? 'volume24h' : 'marketCap';
  sorted.sort((a, b) => {
    const diff = (b[sortKey] || 0) - (a[sortKey] || 0);
    return order === 'asc' ? -diff : diff;
  });

  sorted = sorted.slice(0, safeLimit);

  const items = sorted.map((t, i) => ({
    rank: i + 1,
    tokenAddress: t.address,
    name: t.name,
    symbol: t.symbol,
    creatorAddress: t.creatorAddress,
    holders: Math.floor(Math.random() * 5000) + 50,
    marketCap: t.marketCap,
    marketCapChange24h: +(Math.random() * 40 - 10).toFixed(2),
    logo: t.logo,
  }));

  res.json({ items });
});

module.exports = router;
