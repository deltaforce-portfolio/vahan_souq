# Performance Standards

- Measure before optimizing.
- Define budgets for route performance, API latency, DB query latency and upload experience after establishing baseline.
- Paginate large collections and avoid unbounded payloads.
- Avoid N+1 queries and unnecessary ORM object hydration.
- Use caching only with clear invalidation/consistency rules.
- Keep Next.js client bundles lean and prefer server rendering when appropriate.
- Use direct browser-to-R2 uploads for large media.
- Apply timeouts and resource limits to expensive work.
- Load-test contention-sensitive writes, async artifact generation, and media upload workflows before meaningful scale claims.
