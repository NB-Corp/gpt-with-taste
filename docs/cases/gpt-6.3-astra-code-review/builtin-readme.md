# `@internal/fetch-retry`

`fetchRetry` retries `429`, `502`, `503`, and `504` responses. It reads `Retry-After` automatically from the server's response.

## Quick start

```js
import { fetchRetry } from '@internal/fetch-retry';

const res = await fetchRetry(
  'https://api.example.com/items',
  { headers: { accept: 'application/json' } },
  { retries: 2, maxDelayMs: 1000 },
);

if (!res.ok) throw new Error(`Could not load items (HTTP ${res.status})`);
const data = await res.json();
```

Pass the usual `fetch` settings as the second argument and retry options as the third. With `retries: 2`, you get up to three requests in total. Check `res.ok` before reading the data because `fetchRetry` returns the final response even on HTTP errors.

## How long does `fetchRetry` wait between requests?

- **With `Retry-After`**, the server sets the delay in seconds. A `429` with `Retry-After: 5` makes the example wait **5 seconds**, even with `maxDelayMs: 1000`.
- **Without `Retry-After`**, `fetchRetry` uses exponential backoff. Two consecutive `503` responses without the header make the example wait 250 ms and then 500 ms.

This version expects a non-negative integer in `Retry-After`. HTTP dates, malformed values, and delays that exceed the runtime's timer limit can trigger an immediate retry. To handle the delay yourself, set `retries: 0` and inspect the first response.

## Options

| Option | Default | Description |
| --- | --- | --- |
| `retries` | `3` | Maximum retry attempts after the initial request. |
| `baseDelayMs` | `250` | Initial backoff delay (`250ms`, `500ms`, `1000ms`, ...). |
| `maxDelayMs` | `5000` | Caps each exponential backoff delay when `Retry-After` is absent. |
| `fetchImpl` | `globalThis.fetch` | Custom `fetch` implementation for tests. |
