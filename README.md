# PulseLink URL Shortener System

A production-style URL shortener built with Node.js, Express, MongoDB Atlas, analytics tracking, rate limiting, caching, and a local browser dashboard.

## Live Features

- Shorten long URLs into shareable short codes
- Redirect short links to the original destination
- Track click analytics with timestamps, IPs, and device type
- Protect the API with per-IP rate limiting
- Cache hot URLs in memory for faster redirects
- Support expiry-based links and custom aliases
- Serve a local frontend dashboard at the project root
- Validate the API with an automated smoke test

## Tech Stack

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- Helmet + Morgan
- Vanilla HTML, CSS, and JavaScript frontend
- Docker

## Project Structure

```text
src/
 ├── config/         # DB & environment config
 ├── controllers/    # API handlers
 ├── middlewares/    # Rate limiting, logging, errors
 ├── models/         # MongoDB schemas
 ├── routes/         # API routes
 ├── services/       # Business logic
 ├── utils/          # Helpers (cache, validation)
 └── app.js / server.js

public/
 ├── index.html      # Local dashboard
 └── app.js          # Frontend behavior
```

## Architecture

Client / Browser / Postman
-> Express API Layer
-> Controller Layer
-> Service Layer
-> MongoDB + In-memory Cache
-> Analytics Logger

### Why this design

- API layer keeps HTTP concerns separate from business logic
- Service layer owns code generation, redirects, expiry checks, and analytics writes
- MongoDB stores URLs and click events in separate collections for flexible analytics
- In-memory cache reduces repeated DB reads for hot short codes
- IP-based rate limiting protects the API from request bursts

## API Endpoints

| Method | Endpoint     | Purpose                          | Success |
| ------ | ------------ | -------------------------------- | ------- |
| POST   | /shorten     | Create a short URL               | 201     |
| GET    | /:code       | Redirect to original URL         | 302     |
| GET    | /stats/:code | Fetch analytics for a short code | 200     |
| GET    | /qr/:code    | Generate QR code data            | 200     |
| GET    | /health      | Service and cache health         | 200     |

### POST /shorten body

```json
{
  "originalUrl": "https://example.com",
  "customAlias": "my-link",
  "expiryDays": 7
}
```

### GET /stats/:code response

Returns total clicks, unique clicks, daily click series, device breakdown, and top URLs.

## Local Frontend

Open:

- https://url-d6m4.onrender.com/

The dashboard lets you:

- create short URLs
- load stats by code
- verify the health endpoint visually

## Setup

1. Install dependencies

```bash
npm install
```

2. Configure `.env`

```env
MONGO_URI=mongodb+srv://username:password@cluster0.mongodb.net/urlshortener?retryWrites=true&w=majority&appName=Cluster0
PORT=3000
BASE_URL=http://localhost:3000
```

3. Start the server

```bash
node src/server.js
```

## Testing

Run the smoke test:

```bash
npm run test:smoke
```

Expected checks:

- health passes
- shorten passes
- redirect passes
- stats passes
- rate limiting returns 429 during burst traffic

## Docker

Build:

```bash
docker build -t url-shortener .
```

Run:

```bash
docker run --env-file .env -p 3000:3000 url-shortener
```

## Observability

- Request logging via Morgan
- Structured latency logging
- Structured error logging
- Health endpoint exposes cache stats

## Performance Thinking

- Explicit LRU cache for hot short codes
- Cache-first redirect flow
- MongoDB index support for fast lookups and analytics
- Separate URL and click log collections

## Tradeoffs and Scale Plan

- In-memory cache and rate limiter are process-local
- Click logging is synchronous on redirect
- At larger scale, move cache and rate limit state to Redis
- For higher throughput, batch analytics writes via a queue

## Resume Bullet

Built a production-style URL shortener system with analytics, rate limiting, caching, a local dashboard, and Dockerized deployment using Node.js, Express, and MongoDB Atlas.
