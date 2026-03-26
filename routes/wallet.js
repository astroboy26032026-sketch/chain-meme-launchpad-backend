const express = require('express');
const router = express.Router();

// GET /wallet/transactions
router.get('/transactions', (req, res) => {
  const { address, page = 1, limit = 20 } = req.query;
  if (!address) return res.status(400).json({ error: 'address is required' });

  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);

  // Generate mock transactions
  const total = 25;
  const start = (safePage - 1) * safeLimit;
  const count = Math.min(safeLimit, total - start);
  const transactions = [];

  for (let i = 0; i < Math.max(count, 0); i++) {
    const idx = start + i;
    const isBuy = Math.random() > 0.4;
    transactions.push({
      id: `tx-${idx}-${address.slice(0, 6)}`,
      type: isBuy ? 'BUY' : 'SELL',
      senderAddress: isBuy ? address : `MockRecipient${idx}`,
      recipientAddress: isBuy ? `MockSeller${idx}` : address,
      ethAmount: (Math.random() * 5).toFixed(4),
      tokenAmount: String(Math.floor(Math.random() * 100000)),
      tokenPrice: (Math.random() * 0.01).toFixed(6),
      txHash: `mock_hash_${Date.now()}_${idx}`,
      timestamp: new Date(Date.now() - idx * 3600000).toISOString(),
    });
  }

  res.json({
    transactions,
    items: transactions,
    totalPages: Math.ceil(total / safeLimit),
  });
});

module.exports = router;
