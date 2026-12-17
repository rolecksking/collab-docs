import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createAutosaver, SaveError, type SaveStatus } from "./autosave";

type Patch = { title?: string; content?: string };

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function setup(save: (p: Patch) => Promise<void>) {
  const statuses: string[] = [];
  const saver = createAutosaver<Patch>({ save, onStatus: (s: SaveStatus) => statuses.push(s.state), delay: 1000 });
  return { saver, statuses };
}

describe("autosave", () => {
  it("debounces: many edits within 1s become one save with the latest values", async () => {
    const save = vi.fn(async () => {});
    const { saver, statuses } = setup(save);
    saver.update({ content: "a" });
    await vi.advanceTimersByTimeAsync(500);
    saver.update({ content: "ab" });
    saver.update({ title: "T" });
    await vi.advanceTimersByTimeAsync(999);
    expect(save).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({ content: "ab", title: "T" });
    expect(statuses).toEqual(["saving", "saved"]);
  });

  it("keeps edits made during an in-flight save and saves them next", async () => {
    let release!: () => void;
    const save = vi.fn<(p: Patch) => Promise<void>>(() => new Promise<void>((r) => (release = r)));
    const { saver } = setup(save);
    saver.update({ content: "v1" });
    await vi.advanceTimersByTimeAsync(1000);
    saver.update({ content: "v2" }); // typed while saving
    release();
    await vi.advanceTimersByTimeAsync(1000);
    expect(save).toHaveBeenCalledTimes(2);
    expect(save.mock.calls[1][0]).toEqual({ content: "v2" });
  });

  it("retries retryable failures with backoff and does not lose the edit", async () => {
    const save = vi.fn().mockRejectedValueOnce(new SaveError("offline", true)).mockResolvedValueOnce(undefined);
    const { saver, statuses } = setup(save);
    saver.update({ content: "important" });
    await vi.advanceTimersByTimeAsync(1000);
    expect(statuses.at(-1)).toBe("retrying");
    expect(saver.hasUnsaved()).toBe(true);
    await vi.advanceTimersByTimeAsync(2000);
    expect(save).toHaveBeenLastCalledWith({ content: "important" });
    expect(statuses.at(-1)).toBe("saved");
    expect(saver.hasUnsaved()).toBe(false);
  });

  it("stops on a non-retryable failure but keeps the unsaved patch", async () => {
    const save = vi.fn().mockRejectedValue(new SaveError("You no longer have access.", false));
    const { saver, statuses } = setup(save);
    saver.update({ content: "x" });
    await vi.advanceTimersByTimeAsync(1000);
    expect(statuses.at(-1)).toBe("failed");
    await vi.advanceTimersByTimeAsync(20_000);
    expect(save).toHaveBeenCalledTimes(1);
    expect(saver.hasUnsaved()).toBe(true);
  });
});
