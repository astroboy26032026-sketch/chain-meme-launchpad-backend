# CosmoX Mock API Server

Mock API server for the CosmoX frontend application. Built with Express.js, provides all endpoints needed for development and demo purposes.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Docs:** Swagger UI (`/api-docs`)

## Local Setup

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd mock-api-server

# 2. Install dependencies
npm install

# 3. (Optional) Create .env from example
cp .env.example .env

# 4. Start the server
npm start

# Or with auto-reload (dev mode)
npm run dev
```

Server runs at `http://localhost:3001` by default.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | Server port |
| `ALLOWED_ORIGINS` | `http://localhost:3000,...` | Comma-separated CORS origins |
| `DOMAIN` | `localhost` | Domain returned in auth challenge |

## Deploy on Render

### Step 1 - Create Web Service

1. Go to [render.com](https://render.com) > **New** > **Web Service**
2. Connect your GitHub repo
3. Configure:

| Field | Value |
|-------|-------|
| **Name** | `cosmox-mock-api` |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Plan** | Free |

### Step 2 - Set Environment Variables

In Render dashboard > **Environment**:

```
ALLOWED_ORIGINS=https://your-frontend-domain.com,http://localhost:3000
DOMAIN=cosmox-mock-api.onrender.com
```

> `PORT` is automatically set by Render, no need to add it.

### Step 3 - Deploy

Click **Deploy**. Wait for build to finish. Your API will be live at:

```
https://cosmox-mock-api.onrender.com
```

### Step 4 - Verify

```bash
# Health check
curl https://cosmox-mock-api.onrender.com/health

# Swagger docs
# Open in browser: https://cosmox-mock-api.onrender.com/api-docs
```

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/wallet/challenge` | Request sign challenge |
| POST | `/auth/wallet/login` | Login with wallet signature |
| GET | `/auth/me` | Get current user |
| POST | `/auth/refresh` | Refresh token |
| POST | `/auth/logout` | Logout |

### Token
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/token/search` | Search tokens |
| GET | `/token/info` | Token details |
| GET | `/token/price` | Price + chart data |
| GET | `/token/liquidity` | Liquidity info |
| GET | `/token/trades` | Trade history |
| GET | `/token/holders` | Holder list |
| GET | `/token/addresses` | All token addresses |
| GET | `/token/by-creator` | Tokens by creator |

### Token Create
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/token/upload-image` | Upload token image |
| POST | `/token/create/draft` | Create draft |
| POST | `/token/create/preview-buy` | Preview initial buy |
| POST | `/token/create/finalize` | Finalize creation |
| POST | `/api/v1/tokens/prepare-mint` | Prepare mint tx |
| POST | `/api/v1/tokens/confirm` | Confirm mint |

### Trading
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/trading/buy` | Buy token |
| POST | `/trading/sell` | Sell token |
| POST | `/trading/preview-buy` | Preview buy |
| POST | `/trading/preview-sell` | Preview sell |
| POST | `/trading/submit-signature/:id` | Submit signed tx |
| GET | `/trading/status/:id` | Transaction status |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/chat/messages` | Get messages |
| POST | `/chat/write` | Send message |

### Points
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/points/overview` | Points overview |
| GET | `/points/view` | Detailed view |
| GET | `/points/history` | Points history |

### Reward
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/reward/info` | Reward info |
| POST | `/reward/claim` | Claim SOL |
| POST | `/reward/convert` | Convert points to tickets |
| GET | `/reward/marquee` | Recent winners |
| GET | `/reward/spin-config` | Wheel config |
| POST | `/reward/spin` | Spin the wheel |

### Leaderboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/leaderboard/top` | Top 3 |
| GET | `/leaderboard/list` | Full leaderboard |

### Wallet
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/wallet/transactions` | Transaction history |

### Other
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/upload-to-ipfs` | Mock IPFS upload |
| GET | `/health` | Health check |

## Interactive Docs

Swagger UI available at `/api-docs` with all endpoints documented and testable.

## Notes

- This is a **mock server** for development/demo. All data is in-memory or from JSON files.
- Data resets on server restart (expected behavior for mock API).
- No real blockchain transactions are performed.
