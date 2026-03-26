const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

// In-memory reward state per wallet
const rewardStore = new Map();

// Wheel segments matching the frontend WHEEL_SEGMENTS
const WHEEL_SEGMENTS = [
  { label: '0.2 SOL', value: 0.2 },
  { label: '1 SOL',   value: 1 },
  { label: '0.5 SOL', value: 0.5 },
  { label: '5 SOL',   value: 5 },
  { label: '0.2 SOL', value: 0.2 },
  { label: '10 SOL',  value: 10 },
  { label: '0.5 SOL', value: 0.5 },
  { label: '50 SOL',  value: 50 },
  { label: '1 SOL',   value: 1 },
  { label: '0.2 SOL', value: 0.2 },
];

// Weighted random — lower values are more likely
function pickSegment() {
  const weights = WHEEL_SEGMENTS.map(s => 1 / (s.value + 0.1));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return { index: i, segment: WHEEL_SEGMENTS[i] };
  }
  return { index: 0, segment: WHEEL_SEGMENTS[0] };
}

function getWalletReward(wallet) {
  if (!rewardStore.has(wallet)) {
    rewardStore.set(wallet, {
      tickets: Math.floor(Math.random() * 30) + 5,
      points: Math.floor(Math.random() * 15000) + 500,
      claimableSol: +(Math.random() * 3).toFixed(4),
      cooldownUntil: '',
      recentSpins: [],
    });
  }
  return rewardStore.get(wallet);
}

// GET /reward/info
router.get('/info', (req, res) => {
  const { walletAddress } = req.query;
  if (!walletAddress) return res.status(400).json({ error: 'walletAddress is required' });

  const data = getWalletReward(walletAddress);
  res.json({
    walletAddress,
    tickets: data.tickets,
    points: data.points,
    claimableSol: data.claimableSol,
    cooldownUntil: data.cooldownUntil,
    recentSpins: data.recentSpins.slice(0, 10),
  });
});

// POST /reward/claim
router.post('/claim', (req, res) => {
  const { walletAddress } = req.body;
  if (!walletAddress) return res.status(400).json({ error: 'walletAddress is required' });

  const data = getWalletReward(walletAddress);
  const claimed = data.claimableSol;
  data.claimableSol = 0;
  rewardStore.set(walletAddress, data);

  res.json({
    claimedSol: claimed,
    claimableSol: 0,
    transaction: claimed > 0 ? `mock_claim_tx_${uuidv4().slice(0, 8)}` : null,
    message: claimed > 0 ? `Successfully claimed ${claimed} SOL` : 'Nothing to claim',
  });
});

// GET /reward/marquee
router.get('/marquee', (req, res) => {
  const items = [];
  for (let i = 0; i < 8; i++) {
    items.push({
      userId: `User${Math.floor(Math.random() * 9999)}`,
      payoutSol: +(Math.random() * 10).toFixed(2),
      timeAgo: `${Math.floor(Math.random() * 60) + 1}m ago`,
    });
  }
  res.json({ items });
});

// POST /reward/convert — Convert points to tickets
router.post('/convert', (req, res) => {
  const { walletAddress, points } = req.body;
  if (!walletAddress) return res.status(400).json({ error: 'walletAddress is required' });
  if (!points || points <= 0) return res.status(400).json({ error: 'points must be > 0' });

  const data = getWalletReward(walletAddress);
  const cost = Number(points);
  if (data.points < cost) {
    return res.status(400).json({ error: 'Not enough points' });
  }

  const ticketsEarned = Math.floor(cost / 500);
  if (ticketsEarned <= 0) {
    return res.status(400).json({ error: 'Minimum 500 points to convert' });
  }

  data.points -= ticketsEarned * 500;
  data.tickets += ticketsEarned;
  rewardStore.set(walletAddress, data);

  res.json({
    pointsSpent: ticketsEarned * 500,
    ticketsEarned,
    remainingPoints: data.points,
    totalTickets: data.tickets,
  });
});

// GET /reward/spin-config — Wheel configuration
router.get('/spin-config', (req, res) => {
  res.json({
    segments: WHEEL_SEGMENTS,
    ticketCostPoints: 500,
    cooldownMs: 5000,
    maxSpinsPerDay: 50,
  });
});

// POST /reward/spin — Lucky Wheel spin
router.post('/spin', (req, res) => {
  const { walletAddress } = req.body;
  if (!walletAddress) return res.status(400).json({ error: 'walletAddress is required' });

  const data = getWalletReward(walletAddress);
  if (data.tickets <= 0) {
    return res.status(400).json({ error: 'No tickets available' });
  }

  // Cooldown check
  if (data.cooldownUntil && new Date(data.cooldownUntil) > new Date()) {
    return res.status(429).json({ error: 'Cooldown active', cooldownUntil: data.cooldownUntil });
  }

  data.tickets -= 1;

  // Pick a wheel segment
  const { index, segment } = pickSegment();
  const payoutSol = segment.value;
  data.claimableSol = +(data.claimableSol + payoutSol).toFixed(4);

  // Set cooldown (5 seconds for mock)
  data.cooldownUntil = new Date(Date.now() + 5000).toISOString();

  // Store spin history
  data.recentSpins.unshift({
    time: new Date().toISOString(),
    segmentIndex: index,
    label: segment.label,
    payoutSol,
  });
  if (data.recentSpins.length > 20) data.recentSpins = data.recentSpins.slice(0, 20);

  rewardStore.set(walletAddress, data);

  res.json({
    segmentIndex: index,
    label: segment.label,
    payoutSol,
    ticketsLeft: data.tickets,
    claimableSol: data.claimableSol,
    cooldownUntil: data.cooldownUntil,
  });
});

module.exports = router;
