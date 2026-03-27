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

## Push to GitHub

### Step 1 - Create GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. **Repository name:** `cosmox-mock-api`
3. **Visibility:** Public (required for Render free plan) or Private
4. **DO NOT** check "Add a README" (we already have one)
5. Click **Create repository**

### Step 2 - Push Code

```bash
cd mock-api-server

# Initialize git
git init
git branch -M main

# Add all files
git add .

# Commit
git commit -m "Initial commit - CosmoX Mock API Server"

# Connect to GitHub (replace with your repo URL)
git remote add origin https://github.com/<your-username>/cosmox-mock-api.git

# Push
git push -u origin main
```

> After push, verify on GitHub that `node_modules/` is NOT included (`.gitignore` handles this).

---

## Deploy on Render

### Step 1 - Create Render Account

1. Go to [render.com](https://render.com)
2. Click **Get Started for Free**
3. Sign up with **GitHub** (recommended - auto-connects your repos)

### Step 2 - Create Web Service

1. From Render Dashboard, click **New +** > **Web Service**
2. Select **Build and deploy from a Git repository** > **Next**
3. Find `cosmox-mock-api` in the repo list > Click **Connect**

### Step 3 - Configure Service

Fill in these settings:

| Field | Value |
|-------|-------|
| **Name** | `cosmox-mock-api` |
| **Region** | Singapore (Southeast Asia) or nearest to you |
| **Branch** | `main` |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | Free |

### Step 4 - Set Environment Variables

Scroll down to **Environment Variables** section, click **Add Environment Variable**:

| Key | Value |
|-----|-------|
| `ALLOWED_ORIGINS` | `https://your-frontend-domain.com,http://localhost:3000` |
| `DOMAIN` | `cosmox-mock-api.onrender.com` |

> `PORT` is automatically set by Render - do NOT add it manually.
>
> `ALLOWED_ORIGINS` - Update later when you have the frontend URL.

### Step 5 - Deploy

1. Click **Create Web Service**
2. Render will automatically:
   - Clone your repo
   - Run `npm install`
   - Run `npm start`
3. Wait 2-3 minutes for build to complete
4. Status changes to **Live** = deploy successful

Your API is now live at:
```
https://cosmox-mock-api.onrender.com
```

### Step 6 - Verify Deployment

Open these URLs in browser to verify:

| URL | Expected |
|-----|----------|
| `https://cosmox-mock-api.onrender.com/health` | `{"status":"ok","timestamp":"..."}` |
| `https://cosmox-mock-api.onrender.com/api-docs` | Swagger UI page |
| `https://cosmox-mock-api.onrender.com/token/search` | Token list JSON |

### Auto Deploy

Every time you push to `main` branch, Render automatically redeploys:

```bash
# Make changes, then:
git add .
git commit -m "Update something"
git push
# Render auto-deploys in ~2 minutes
```

### Troubleshooting

| Issue | Solution |
|-------|----------|
| Build failed | Check Render logs > **Events** tab |
| CORS error on frontend | Update `ALLOWED_ORIGINS` env var with your frontend URL |
| Server sleeping (free plan) | Free plan sleeps after 15 min inactive. First request takes ~30s to wake up |
| 502 Bad Gateway | Check **Logs** tab for errors. Make sure `npm start` works locally first |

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
