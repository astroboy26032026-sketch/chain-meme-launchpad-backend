const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

// In-memory sessions
const sessions = new Map();

// Simple JWT-like token (NOT real JWT, just for mock)
function generateToken(wallet) {
  const token = `mock_${uuidv4().replace(/-/g, '')}`;
  sessions.set(token, {
    wallet,
    id: Math.floor(Math.random() * 10000),
    role: 'user',
    createdAt: new Date().toISOString(),
    expiresAt: Date.now() + 3600000, // 1 hour
  });
  return token;
}

function getSession(req) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7);
  const session = sessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return { ...session, token };
}

// POST /auth/wallet/challenge
router.post('/wallet/challenge', (req, res) => {
  const { wallet } = req.body;
  if (!wallet) return res.status(400).json({ error: 'wallet is required' });

  const nonce = uuidv4();
  const challenge = `Sign this message to authenticate with CosmoX.\n\nWallet: ${wallet}\nNonce: ${nonce}`;

  res.json({
    nonce,
    expiresInSeconds: 300,
    challenge,
    domain: process.env.DOMAIN || 'localhost',
  });
});

// POST /auth/wallet/login
router.post('/wallet/login', (req, res) => {
  const { wallet, signature } = req.body;
  if (!wallet) return res.status(400).json({ error: 'wallet is required' });
  if (!signature) return res.status(400).json({ error: 'signature is required' });

  // Mock: accept any signature
  const token = generateToken(wallet);
  const session = sessions.get(token);

  res.json({
    access_token: token,
    token_type: 'Bearer',
    isNewUser: Math.random() > 0.5,
    userProfile: {
      walletAddress: wallet,
      createdAt: session.createdAt,
    },
    expiresInSec: 3600,
  });
});

// GET /auth/me
router.get('/me', (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: 'Unauthorized' });

  res.json({
    wallet: session.wallet,
    role: session.role,
    id: session.id,
    authenticated: true,
    address: session.wallet,
    expiresInSec: Math.max(0, Math.floor((session.expiresAt - Date.now()) / 1000)),
  });
});

// POST /auth/refresh
router.post('/refresh', (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: 'Unauthorized' });

  // Delete old token, create new
  sessions.delete(session.token);
  const newToken = generateToken(session.wallet);

  res.json({
    jwt: newToken,
    expiresInSec: 3600,
  });
});

// POST /auth/logout
router.post('/logout', (req, res) => {
  const session = getSession(req);
  if (session) sessions.delete(session.token);
  res.json({ ok: true });
});

// Export helper for other routes to verify auth
router.getSession = getSession;

module.exports = router;
