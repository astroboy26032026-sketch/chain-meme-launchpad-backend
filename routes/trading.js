const express = require('express');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');
const router = express.Router();

// In-memory transaction status tracking
const transactionStatuses = new Map();

function loadTokens() {
  return JSON.parse(fs.readFileSync(path.join(__dirname, '../data/tokens.json'), 'utf-8'));
}

// POST /trading/buy
router.post('/buy', (req, res) => {
  const { tokenAddress, amountInSol, amountInToken, slippageBps = 100, referrer } = req.body;
  if (!tokenAddress) return res.status(400).json({ error: 'tokenAddress is required' });

  const tokens = loadTokens();
  const token = tokens.find(t => t.address === tokenAddress);
  if (!token) return res.status(404).json({ error: 'Token not found' });

  const price = Number(token.priceUsd) || 0.001;
  const solAmount = amountInSol ? Number(amountInSol) / 1e9 : (Number(amountInToken) * price) / 178;
  const tokenAmount = amountInToken ? Number(amountInToken) : (solAmount * 178) / price;

  const transactionId = uuidv4();
  const txBase64 = Buffer.from(`mock_tx_buy_${transactionId}`).toString('base64');

  // Store status
  transactionStatuses.set(transactionId, {
    transactionId,
    status: 'PENDING',
    signature: null,
    error: null,
    updatedAt: new Date().toISOString(),
  });

  res.json({
    tokenAddress,
    txBase64,
    transactionId,
    amountInSol: solAmount,
    amountOutToken: tokenAmount,
    executionPrice: price,
    slippageBps: Number(slippageBps),
    feePlatform: solAmount * 0.01,
    feeReferral: referrer ? solAmount * 0.005 : 0,
    tracking: {
      submitSignatureEndpoint: `/trading/submit-signature/${transactionId}`,
      statusEndpoint: `/trading/status/${transactionId}`,
      statusBySignatureEndpoint: `/trading/status-by-signature`,
    },
  });
});

// POST /trading/sell
router.post('/sell', (req, res) => {
  const { tokenAddress, amountInToken, slippageBps = 100, referrer } = req.body;
  if (!tokenAddress) return res.status(400).json({ error: 'tokenAddress is required' });
  if (!amountInToken) return res.status(400).json({ error: 'amountInToken is required' });

  const tokens = loadTokens();
  const token = tokens.find(t => t.address === tokenAddress);
  if (!token) return res.status(404).json({ error: 'Token not found' });

  const price = Number(token.priceUsd) || 0.001;
  const solOut = (Number(amountInToken) * price) / 178;

  const transactionId = uuidv4();
  const txBase64 = Buffer.from(`mock_tx_sell_${transactionId}`).toString('base64');

  transactionStatuses.set(transactionId, {
    transactionId,
    status: 'PENDING',
    signature: null,
    error: null,
    updatedAt: new Date().toISOString(),
  });

  res.json({
    tokenAddress,
    txBase64,
    transactionId,
    amountInToken: Number(amountInToken),
    amountOutSol: solOut,
    executionPrice: price,
    slippageBps: Number(slippageBps),
    feePlatform: solOut * 0.01,
    feeReferral: referrer ? solOut * 0.005 : 0,
    tracking: {
      submitSignatureEndpoint: `/trading/submit-signature/${transactionId}`,
      statusEndpoint: `/trading/status/${transactionId}`,
      statusBySignatureEndpoint: `/trading/status-by-signature`,
    },
  });
});

// POST /trading/preview-buy
router.post('/preview-buy', (req, res) => {
  const { tokenAddress, amountSol } = req.body;
  if (!tokenAddress) return res.status(400).json({ error: 'tokenAddress is required' });
  if (!amountSol || amountSol <= 0) return res.status(400).json({ error: 'amountSol must be > 0' });

  const tokens = loadTokens();
  const token = tokens.find(t => t.address === tokenAddress);
  if (!token) return res.status(404).json({ error: 'Token not found' });

  const price = Number(token.priceUsd) || 0.001;
  const estimatedTokens = (amountSol * 178) / price;
  const feeLamports = Math.floor(amountSol * 1e9 * 0.01);

  res.json({
    tokenAddress,
    amountSol: Number(amountSol),
    estimatedTokens: Math.floor(estimatedTokens),
    price,
    quoteLamports: String(Math.floor(amountSol * 1e9)),
    feeLamports: String(feeLamports),
    totalSol: amountSol * 1.01,
    firstBuyFeeSol: 0,
    isFirstBuy: false,
    note: 'Mock preview - prices are simulated',
  });
});

// POST /trading/preview-sell
router.post('/preview-sell', (req, res) => {
  const { tokenAddress, amountInToken } = req.body;
  if (!tokenAddress) return res.status(400).json({ error: 'tokenAddress is required' });
  if (!amountInToken || amountInToken <= 0) return res.status(400).json({ error: 'amountInToken must be > 0' });

  const tokens = loadTokens();
  const token = tokens.find(t => t.address === tokenAddress);
  if (!token) return res.status(404).json({ error: 'Token not found' });

  const price = Number(token.priceUsd) || 0.001;
  const estimatedSol = (amountInToken * price) / 178;

  res.json({
    tokenAddress,
    amountInToken: Number(amountInToken),
    estimatedSol,
    lamportsOut: String(Math.floor(estimatedSol * 1e9)),
    price,
    note: 'Mock preview - prices are simulated',
  });
});

// POST /trading/submit-signature/:id
router.post('/submit-signature/:id', (req, res) => {
  const { id: txId } = req.params;
  const { id, txSignature } = req.body;

  const transactionId = txId || id;
  if (!transactionId) return res.status(400).json({ error: 'transactionId is required' });
  if (!txSignature) return res.status(400).json({ error: 'txSignature is required' });

  // Update status to SUBMITTED, then auto-confirm after a moment
  const status = transactionStatuses.get(transactionId) || { transactionId };
  status.status = 'CONFIRMED';
  status.signature = txSignature;
  status.updatedAt = new Date().toISOString();
  transactionStatuses.set(transactionId, status);

  res.json({
    transactionId,
    signature: txSignature,
    status: 'CONFIRMED',
    message: 'Transaction confirmed (mock)',
  });
});

// GET /trading/status/:id
router.get('/status/:id', (req, res) => {
  const { id } = req.params;
  const status = transactionStatuses.get(id);

  if (!status) {
    return res.json({
      transactionId: id,
      status: 'CONFIRMED',
      signature: 'mock_signature_' + id.slice(0, 8),
      error: null,
      updatedAt: new Date().toISOString(),
    });
  }

  res.json(status);
});

// GET /trading/status-by-signature
router.get('/status-by-signature', (req, res) => {
  const { signature } = req.query;
  if (!signature) return res.status(400).json({ error: 'signature is required' });

  // Find by signature
  for (const [, status] of transactionStatuses) {
    if (status.signature === signature) {
      return res.json(status);
    }
  }

  res.json({
    transactionId: 'unknown',
    status: 'CONFIRMED',
    signature,
    error: null,
    updatedAt: new Date().toISOString(),
  });
});

module.exports = router;
