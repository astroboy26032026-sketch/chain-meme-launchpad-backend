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

## API Endpoints
https://chain-meme-launchpad-backend.onrender.com/api-docs/

## Interactive Docs
Swagger UI available at `/api-docs` with all endpoints documented and testable.

## Notes

- This is a **mock server** for development/demo. All data is in-memory or from JSON files.
- Data resets on server restart (expected behavior for mock API).
- No real blockchain transactions are performed.
