# `@internal/fetch-retry`

Small wrapper around `fetch` that retries transient `429`, `502`, `503`, and `504` responses with exponential backoff.

## Quick start

```js
import { fetchRetry } from '@internal/fetch-retry';

const res = await fetchRetry('https://api.example.com/items', {
  headers: { accept: 'application/json' },
});
const data = await res.json();
```

## Options

| Option | Default | Description |
| --- | --- | --- |
| `retries` | `3` | Maximum retry attempts after the initial request. |
| `baseDelayMs` | `250` | Initial backoff delay (`250ms`, `500ms`, `1000ms`, ...). |
| `maxDelayMs` | `5000` | Upper bound for computed backoff delay. |
| `fetchImpl` | `globalThis.fetch` | Custom `fetch` implementation for tests. |
