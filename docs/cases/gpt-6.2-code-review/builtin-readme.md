# `@internal/fetch-retry`

Small wrapper around `fetch` that retries transient `429`, `502`, `503`, and `504` responses using `Retry-After` delays or exponential backoff.

## Quick start

```js
import { fetchRetry } from '@internal/fetch-retry';

const res = await fetchRetry('https://api.example.com/items', {
  headers: { accept: 'application/json' },
}, {
  retries: 2,
});
if (!res.ok) throw new Error(`API returned HTTP ${res.status}`);
const data = await res.json();
```

## Retry timing

`fetchRetry` automatically reads `Retry-After` on `429`, `502`, `503`, and `504` responses when another retry is available. For example, `Retry-After: 2` on a `429` schedules the next attempt after two seconds. If the header is absent, the client uses exponential backoff capped by `maxDelayMs`. A delay from `Retry-After` can exceed that cap.

The supported header format is a non-negative integer number of seconds. HTTP-date values and malformed headers can cause a near-immediate retry. If you need to handle those responses yourself, pass `{ retries: 0 }` as the third argument to receive the first response directly. With retries enabled, exhausting the retry limit returns the last response.

## Options

| Option | Default | Description |
| --- | --- | --- |
| `retries` | `3` | Maximum retry attempts after the initial request. |
| `baseDelayMs` | `250` | Initial backoff delay (`250ms`, `500ms`, `1000ms`, ...). |
| `maxDelayMs` | `5000` | Upper bound in milliseconds for exponential backoff when `Retry-After` is absent. |
| `fetchImpl` | `globalThis.fetch` | Custom `fetch` implementation for tests. |
