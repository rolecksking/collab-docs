/**
 * Debounced autosave that never drops edits silently.
 * - Edits are merged into a pending patch; a save runs `delay` ms after the last edit.
 * - Edits made while a save is in flight are kept and saved next.
 * - Retryable failures (network / 5xx) retry with backoff, keeping the pending patch.
 * - Non-retryable failures (e.g. 403 lost access) stop and report, still keeping the patch.
 */

export type SaveStatus = { state: "idle" | "saving" | "saved" | "retrying" } | { state: "failed"; message: string };

export class SaveError extends Error {
  constructor(
    message: string,
    readonly retryable: boolean,
  ) {
    super(message);
  }
}

export function createAutosaver<P extends object>(opts: {
  save: (patch: P) => Promise<void>;
  onStatus: (s: SaveStatus) => void;
  delay?: number;
  maxBackoff?: number;
}) {
  const delay = opts.delay ?? 1000;
  const maxBackoff = opts.maxBackoff ?? 10_000;
  let pending: Partial<P> | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let inFlight = false;
  let attempt = 0;
  let stopped = false;
  let disposed = false;

  const schedule = (ms: number) => {
    if (timer) clearTimeout(timer);
    timer = null;
    // After dispose (editor closed), send remaining edits right away, but don't retry forever.
    if (disposed) {
      if (attempt === 0) void run();
      return;
    }
    timer = setTimeout(run, ms);
  };

  async function run() {
    timer = null;
    if (inFlight || !pending || stopped) return;
    const patch = pending;
    pending = null;
    inFlight = true;
    opts.onStatus({ state: "saving" });
    try {
      await opts.save(patch as P);
      attempt = 0;
      inFlight = false;
      if (pending) schedule(delay);
      else opts.onStatus({ state: "saved" });
    } catch (e) {
      inFlight = false;
      pending = { ...patch, ...(pending ?? {}) }; // newer edits win, nothing is lost
      const err = e instanceof SaveError ? e : new SaveError("Network error", true);
      if (err.retryable) {
        attempt += 1;
        opts.onStatus({ state: "retrying" });
        schedule(Math.min(1000 * 2 ** attempt, maxBackoff));
      } else {
        stopped = true;
        opts.onStatus({ state: "failed", message: err.message });
      }
    }
  }

  return {
    update(patch: Partial<P>) {
      if (stopped || disposed) return;
      pending = { ...(pending ?? {}), ...patch };
      if (!inFlight) schedule(delay);
    },
    /** Save now (e.g. on blur or before leaving). */
    flush() {
      if (pending && !inFlight) schedule(0);
    },
    hasUnsaved: () => pending !== null || inFlight,
    /** Editor closed: send any pending edits now (never drop them), then accept no more. */
    dispose() {
      disposed = true;
      if (timer) clearTimeout(timer);
      timer = null;
      if (pending && !inFlight && !stopped) void run();
    },
  };
}
