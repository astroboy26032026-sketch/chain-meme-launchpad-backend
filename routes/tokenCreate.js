const express = require('express');
const { v4: uuidv4 } = require('uuid');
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

// In-memory drafts
const drafts = new Map();

// POST /token/upload-image
router.post('/upload-image', (req, res) => {
  const { image } = req.body;
  if (!image) return res.status(400).json({ error: 'image is required' });

  const hash = uuidv4().slice(0, 12);
  res.json({
    imageUrl: `https://api.dicebear.com/7.x/identicon/svg?seed=${hash}&backgroundColor=7c3aed`,
    ipfsUri: `ipfs://Qm${hash}MockIPFSHash1234567890`,
    note: 'Mock upload - image not actually stored',
  });
});

// POST /token/create/draft
router.post('/create/draft', (req, res) => {
  const { name, symbol, description, imageUrl, isNSFW, socials } = req.body;

  if (!name) return res.status(400).json({ error: 'name is required' });
  if (!symbol) return res.status(400).json({ error: 'symbol is required' });
  if (!imageUrl) return res.status(400).json({ error: 'imageUrl is required' });

  const draftId = uuidv4();
  drafts.set(draftId, {
    draftId,
    name,
    symbol: symbol.toUpperCase(),
    description: description || '',
    imageUrl,
    isNSFW: Boolean(isNSFW),
    socials: socials || {},
    status: 'DRAFT',
    expiresAt: new Date(Date.now() + 3600000).toISOString(),
    createdAt: new Date().toISOString(),
  });

  res.json({
    draftId,
    status: 'DRAFT',
    expiresAt: drafts.get(draftId).expiresAt,
    note: 'Draft created successfully. Finalize within 1 hour.',
  });
});

// POST /token/create/preview-buy
router.post('/create/preview-buy', (req, res) => {
  const { draftId, amountSol } = req.body;
  if (!draftId) return res.status(400).json({ error: 'draftId is required' });
  if (!amountSol || amountSol <= 0) return res.status(400).json({ error: 'amountSol must be > 0' });

  const draft = drafts.get(draftId);
  if (!draft) return res.status(404).json({ error: 'Draft not found' });

  const price = 0.000001; // initial bonding curve price
  const estimatedTokens = Math.floor(amountSol / price);

  res.json({
    amountSol: Number(amountSol),
    estimatedTokens,
    price,
    note: 'Mock preview for initial buy on bonding curve',
  });
});

// POST /token/create/finalize
router.post('/create/finalize', (req, res) => {
  const {
    draftId, initialBuySol, decimals, curveType,
    basePriceLamports, slopeLamports, bondingCurveSupply, graduateTargetLamports,
  } = req.body;

  if (!draftId) return res.status(400).json({ error: 'draftId is required' });

  const draft = drafts.get(draftId);
  if (!draft) return res.status(404).json({ error: 'Draft not found or expired' });

  // Generate a mock token address
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz123456789';
  let tokenAddress = '';
  for (let i = 0; i < 44; i++) tokenAddress += chars[Math.floor(Math.random() * chars.length)];

  let marketAddress = '';
  for (let i = 0; i < 44; i++) marketAddress += chars[Math.floor(Math.random() * chars.length)];

  // Add to tokens.json
  const tokens = loadTokens();
  const newToken = {
    id: String(tokens.length + 1),
    chainId: 101,
    address: tokenAddress,
    creatorAddress: 'MockCreator' + uuidv4().slice(0, 8),
    name: draft.name,
    symbol: draft.symbol,
    logo: draft.imageUrl,
    description: draft.description,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    website: draft.socials?.website || '',
    telegram: draft.socials?.telegram || '',
    discord: draft.socials?.discord || '',
    twitter: draft.socials?.twitter || '',
    youtube: draft.socials?.youtube || '',
    latestTransactionTimestamp: new Date().toISOString(),
    marketCap: initialBuySol ? initialBuySol * 178 : 0,
    priceUsd: 0.000001,
    volume24h: 0,
    status: 'ACTIVE',
    isNSFW: draft.isNSFW,
    progressDex: 0,
    maxCap: 1000000,
    _count: { liquidityEvents: 0 },
  };

  tokens.push(newToken);
  saveTokens(tokens);
  drafts.delete(draftId);

  res.json({
    tokenAddress,
    marketAddress,
    txId: `mock_finalize_tx_${uuidv4().slice(0, 8)}`,
    createdAt: newToken.createdAt,
    initialBuyNote: initialBuySol > 0 ? `Initial buy of ${initialBuySol} SOL processed` : undefined,
  });
});

// POST /api/v1/tokens/prepare-mint
router.post('/prepare-mint', (req, res) => {
  const { seed, decimals, initialAmount, symbol, name } = req.body;
  if (!symbol || !name) return res.status(400).json({ error: 'symbol and name are required' });

  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz123456789';
  let mint = '';
  for (let i = 0; i < 44; i++) mint += chars[Math.floor(Math.random() * chars.length)];
  let ata = '';
  for (let i = 0; i < 44; i++) ata += chars[Math.floor(Math.random() * chars.length)];

  res.json({
    mint,
    ata,
    txBase64: Buffer.from(`mock_prepare_mint_${mint}`).toString('base64'),
    symbol,
    name,
    note: 'Mock prepare-mint transaction',
  });
});

// POST /api/v1/tokens/confirm
router.post('/confirm', (req, res) => {
  const { mint, symbol, name } = req.body;
  if (!mint) return res.status(400).json({ error: 'mint is required' });

  res.json({
    ok: true,
    token: {
      mint,
      symbol: symbol || 'UNKNOWN',
      name: name || 'Unknown Token',
      creator: 'MockCreator' + uuidv4().slice(0, 8),
      status: 'active',
      createdAt: new Date().toISOString(),
    },
  });
});

module.exports = router;
