# `@internal/fetch-retry`

Small wrapper around `fetch` that retries `429`, `502`, `503`, and `504` responses.

## Quick start

```js
import { fetchRetry } from '@internal/fetch-retry';

const res = await fetchRetry('https://api.example.com/items', {
  headers: { accept: 'application/json' },
});
if (!res.ok) throw new Error(`Request failed: ${res.status}`);
const data = await res.json();
```

## Retry timing

If the API returns `429` with `Retry-After: 2`, `fetchRetry` waits 2 seconds before retrying. No request header or option is needed. With no `Retry-After` header, the default backoff waits are 250 ms, 500 ms, and 1,000 ms. If retries are exhausted, `fetchRetry` returns the last response without waiting again.

Use this with APIs that send `Retry-After` in whole seconds. HTTP dates trigger an almost immediate retry, and malformed values can do the same. `maxDelayMs` does not cap delays from `Retry-After`. If the API sends dates or you need a hard cap on retry waits, pass `{ retries: 0 }` as the third argument and handle retries in the caller.

## Options

| Option | Default | Description |
| --- | --- | --- |
| `retries` | `3` | Maximum retry attempts after the initial request. |
| `baseDelayMs` | `250` | Starting delay for exponential backoff, in milliseconds. |
| `maxDelayMs` | `5000` | Maximum backoff delay, in milliseconds, when `Retry-After` is absent. |
| `fetchImpl` | `globalThis.fetch` | Custom `fetch` implementation for tests. |
