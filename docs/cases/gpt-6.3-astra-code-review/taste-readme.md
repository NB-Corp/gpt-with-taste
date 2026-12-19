# `@internal/fetch-retry`

`fetchRetry` wraps `fetch` and retries `429`, `502`, `503`, and `504` responses.

## Quick start

```js
import { fetchRetry } from '@internal/fetch-retry';

const res = await fetchRetry(
  'https://api.example.com/items',
  { headers: { accept: 'application/json' } },
  { retries: 2, maxDelayMs: 1000 },
);

if (!res.ok) throw new Error(`Failed to fetch items: HTTP ${res.status}`);
const data = await res.json();
```

Pass `fetch` settings as the second argument and retry options as the third.
With `retries: 2`, you get at most three requests. If the last one still fails
with an HTTP error, `fetchRetry` returns that response, so check `res.ok`.

## How `Retry-After` affects the wait

`fetchRetry` reads the **response** header automatically. For example, if the
first request above gets `429` with `Retry-After: 2`, it waits **2 seconds**
before retrying, even with `maxDelayMs: 1000`.

Without the header, `fetchRetry` uses exponential backoff. With the defaults,
the waits are 250 ms, 500 ms, then 1000 ms. If only the first response has
`Retry-After: 2`, the second wait is still 500 ms.

Only delays in seconds are supported. An HTTP date or a nonnumeric value
can cause an almost immediate retry instead of the usual backoff.

## Options

| Option | Default | Description |
| --- | --- | --- |
| `retries` | `3` | Maximum retry attempts after the initial request. |
| `baseDelayMs` | `250` | Initial backoff delay (`250ms`, `500ms`, `1000ms`, ...). |
| `maxDelayMs` | `5000` | Caps each exponential backoff delay, not `Retry-After` waits. |
| `fetchImpl` | `globalThis.fetch` | Custom `fetch` implementation for tests. |
