# 2-Minute Interview Explanation Script

I built a production-style URL shortener using Node.js, Express, and MongoDB with a layered architecture to keep concerns clean and scalable.

The API layer exposes endpoints for creating links, redirecting, fetching analytics, and generating QR codes. The service layer handles business logic like code generation, expiry checks, cache-first lookups, and analytics aggregation. The data layer uses two collections: one for URL metadata and one for click events, which keeps the redirect path fast and analytics flexible.

For performance, I implemented an explicit in-memory LRU cache. Redirect requests read from cache first, then fall back to MongoDB and warm the cache on miss. I also added indexes on short code and analytics fields to keep lookups and time-series queries efficient.

For reliability and abuse protection, I added request validation and per-IP rate limiting with a fixed window. If clients exceed the limit, the API returns HTTP 429.

For observability, I log requests, structured errors, and per-request latency so behavior is measurable in production-style environments. The health endpoint also exposes cache metrics like hits, misses, and evictions.

The project is containerized with Docker and includes deployment-ready configuration for Render or Railway with MongoDB Atlas. At larger scale, I would move cache and rate limiter state to Redis and shift click analytics writes to an async queue for higher throughput.
