const express = require('express');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const DATA_FILE = path.join(__dirname, '../data/chats.json');

function loadChats() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch {
    return {};
  }
}

function saveChats(chats) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(chats, null, 2));
}

// GET /chat/messages
router.get('/messages', (req, res) => {
  const { tokenAddress, limit = 30, cursor } = req.query;
  if (!tokenAddress) return res.status(400).json({ error: 'tokenAddress is required' });

  const chats = loadChats();
  let filtered = chats
    .filter(c => c.tokenAddress === tokenAddress)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  const safeLimit = Math.min(Math.max(Number(limit) || 30, 1), 100);

  let startIndex = 0;
  if (cursor) {
    const idx = filtered.findIndex(c => c.messageId === cursor);
    if (idx !== -1) startIndex = idx + 1;
  }

  const messages = filtered.slice(startIndex, startIndex + safeLimit);
  const hasMore = startIndex + safeLimit < filtered.length;

  res.json({
    tokenAddress,
    nextCursor: hasMore ? messages[messages.length - 1]?.messageId || null : null,
    messages,
  });
});

// POST /chat/write
router.post('/write', (req, res) => {
  const { tokenAddress, walletAddress, message } = req.body;

  if (!tokenAddress) return res.status(400).json({ error: 'tokenAddress is required' });
  if (!walletAddress) return res.status(400).json({ error: 'walletAddress is required' });
  if (!message || !message.trim()) return res.status(400).json({ error: 'message is required' });

  const newMessage = {
    messageId: `msg-${uuidv4().slice(0, 8)}`,
    tokenAddress,
    walletAddress,
    message: message.trim().slice(0, 500), // max 500 chars
    timestamp: new Date().toISOString(),
  };

  const chats = loadChats();
  chats.push(newMessage);
  saveChats(chats);

  res.json(newMessage);
});

module.exports = router;
