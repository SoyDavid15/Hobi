// Bounded network requests, including cancellation passed by the SDK.
export function timedFetch(fetcher: typeof fetch, milliseconds = 30000): typeof fetch {
  return async (input, init) => {
    const signal = init?.signal;
    const controller = new AbortController();
    const cancel = () => controller.abort();
    if (signal?.aborted) cancel();
    else signal?.addEventListener('abort', cancel, { once: true });
    const timeout = setTimeout(cancel, milliseconds);
    try { return await fetcher(input, { ...init, signal: controller.signal }); }
    finally { clearTimeout(timeout); signal?.removeEventListener('abort', cancel); }
  };
}
