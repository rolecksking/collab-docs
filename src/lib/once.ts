/**
 * Lets an async action (e.g. "create a document, then open it") start only once.
 * A second call while it is running, or after it succeeded (we're navigating away),
 * is ignored. A failure unlocks it so the user can try again; reset() unlocks it
 * when the page is shown again.
 */
export function createOnce() {
  let busy = false;
  return {
    async run<T>(fn: () => Promise<T>): Promise<T | undefined> {
      if (busy) return undefined;
      busy = true;
      try {
        return await fn();
      } catch (e) {
        busy = false;
        throw e;
      }
    },
    reset() {
      busy = false;
    },
    get busy() {
      return busy;
    },
  };
}
