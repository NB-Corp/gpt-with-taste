export async function fetchRetry(url, init = {}, options = {}) {
  const {
    retries = 3,
    baseDelayMs = 250,
    maxDelayMs = 5000,
    fetchImpl = globalThis.fetch,
  } = options;

  let attempt = 0;
  while (true) {
    const response = await fetchImpl(url, init);
    if (response.ok || attempt >= retries || ![429, 502, 503, 504].includes(response.status)) {
      return response;
    }

    const retryAfter = response.headers.get('retry-after');
    const delayMs = retryAfter !== null
      ? Number(retryAfter) * 1000
      : Math.min(maxDelayMs, baseDelayMs * (2 ** attempt));

    await new Promise(resolve => setTimeout(resolve, delayMs));
    attempt += 1;
  }
}
