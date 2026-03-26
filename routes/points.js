const express = require('express');
const router = express.Router();

// In-memory points data (per wallet)
const pointsStore = new Map();

function getWalletPoints(wallet) {
  if (!pointsStore.has(wallet)) {
    const DAY = 86400000;
    pointsStore.set(wallet, {
      points: Math.floor(Math.random() * 20000) + 1000,
      tickets: Math.floor(Math.random() * 50) + 5,
      history: [
        { type: 'TRADE_BUY', points: 500, timestamp: new Date(Date.now() - DAY * 1).toISOString() },
        { type: 'TRADE_SELL', points: 300, timestamp: new Date(Date.now() - DAY * 2).toISOString() },
        { type: 'REFERRAL', points: 1000, timestamp: new Date(Date.now() - DAY * 3).toISOString() },
        { type: 'DAILY_LOGIN', points: 100, timestamp: new Date(Date.now() - DAY * 4).toISOString() },
        { type: 'TRADE_BUY', points: 750, timestamp: new Date(Date.now() - DAY * 5).toISOString() },
        { type: 'TRADE_SELL', points: 420, timestamp: new Date(Date.now() - DAY * 6).toISOString() },
        { type: 'DAILY_LOGIN', points: 100, timestamp: new Date(Date.now() - DAY * 7).toISOString() },
        { type: 'TRADE_BUY', points: 1200, timestamp: new Date(Date.now() - DAY * 8).toISOString() },
        { type: 'REFERRAL', points: 800, timestamp: new Date(Date.now() - DAY * 9).toISOString() },
        { type: 'TRADE_BUY', points: 350, timestamp: new Date(Date.now() - DAY * 10).toISOString() },
        { type: 'TRADE_SELL', points: 600, timestamp: new Date(Date.now() - DAY * 11).toISOString() },
        { type: 'DAILY_LOGIN', points: 100, timestamp: new Date(Date.now() - DAY * 12).toISOString() },
        { type: 'TRADE_BUY', points: 900, timestamp: new Date(Date.now() - DAY * 13).toISOString() },
        { type: 'REFERRAL', points: 1500, timestamp: new Date(Date.now() - DAY * 14).toISOString() },
        { type: 'TRADE_SELL', points: 250, timestamp: new Date(Date.now() - DAY * 15).toISOString() },
        { type: 'DAILY_LOGIN', points: 100, timestamp: new Date(Date.now() - DAY * 16).toISOString() },
        { type: 'TRADE_BUY', points: 680, timestamp: new Date(Date.now() - DAY * 17).toISOString() },
        { type: 'TRADE_BUY', points: 1100, timestamp: new Date(Date.now() - DAY * 18).toISOString() },
        { type: 'REFERRAL', points: 500, timestamp: new Date(Date.now() - DAY * 19).toISOString() },
        { type: 'DAILY_LOGIN', points: 100, timestamp: new Date(Date.now() - DAY * 20).toISOString() },
      ],
    });
  }
  return pointsStore.get(wallet);
}

// GET /points/overview
router.get('/overview', (req, res) => {
  const { walletAddress } = req.query;
  if (!walletAddress) return res.status(400).json({ error: 'walletAddress is required' });

  const data = getWalletPoints(walletAddress);
  res.json({
    points: data.points,
    tickets: data.tickets,
  });
});

// GET /points/view
router.get('/view', (req, res) => {
  const { walletAddress } = req.query;
  if (!walletAddress) return res.status(400).json({ error: 'walletAddress is required' });

  const data = getWalletPoints(walletAddress);
  const currentVolume = data.points * 0.1;
  const nextRankVolume = 50000;

  res.json({
    rank: {
      current: currentVolume >= 50000 ? 'Gold' : currentVolume >= 10000 ? 'Silver' : 'Bronze',
      next: currentVolume >= 50000 ? 'Platinum' : currentVolume >= 10000 ? 'Gold' : 'Silver',
      currentVolume,
      nextRankVolume,
      remainingVolume: Math.max(0, nextRankVolume - currentVolume),
      progressPercent: Math.min(100, (currentVolume / nextRankVolume) * 100),
    },
  });
});

// GET /points/history
router.get('/history', (req, res) => {
  const { walletAddress } = req.query;
  if (!walletAddress) return res.status(400).json({ error: 'walletAddress is required' });

  const data = getWalletPoints(walletAddress);
  res.json({
    items: data.history,
  });
});

module.exports = router;
