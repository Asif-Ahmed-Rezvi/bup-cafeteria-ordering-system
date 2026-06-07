// Replaces Firestore's onSnapshot real-time listeners with interval polling.
// `poll` immediately runs the fetcher, then re-runs it every `intervalMs`,
// invoking `cb` with each result. Returns an unsubscribe function that stops
// further polling. Errors from the fetcher are swallowed (the previous value is
// kept) so a transient failure doesn't tear down the subscription.

export const DEFAULT_POLL_MS = 4000;

export function poll<T>(
  fetcher: () => Promise<T>,
  cb: (value: T) => void,
  intervalMs: number = DEFAULT_POLL_MS
): () => void {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const tick = async () => {
    try {
      const value = await fetcher();
      if (!stopped) cb(value);
    } catch {
      // Keep the last good value; try again next interval.
    } finally {
      if (!stopped) timer = setTimeout(tick, intervalMs);
    }
  };

  void tick();

  return () => {
    stopped = true;
    if (timer) clearTimeout(timer);
  };
}
