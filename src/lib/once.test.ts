import { describe, expect, it, vi } from "vitest";
import { createOnce } from "./once";

describe("createOnce (New document button)", () => {
  it("runs the action exactly once on a double click", async () => {
    const gate = createOnce();
    let resolve!: (id: string) => void;
    const create = vi.fn(() => new Promise<string>((r) => (resolve = r)));
    const first = gate.run(create);
    const second = gate.run(create); // second click while the first request is in flight
    resolve("doc-1");
    expect(await first).toBe("doc-1");
    expect(await second).toBeUndefined();
    expect(create).toHaveBeenCalledTimes(1);
  });

  it("stays locked after success until the page is shown again (reset)", async () => {
    const gate = createOnce();
    const create = vi.fn(async () => "doc");
    await gate.run(create);
    await gate.run(create); // click during navigation
    expect(create).toHaveBeenCalledTimes(1);
    gate.reset(); // home page shown again
    expect(gate.busy).toBe(false);
    await gate.run(create);
    expect(create).toHaveBeenCalledTimes(2);
  });

  it("unlocks after a failure so the user can retry", async () => {
    const gate = createOnce();
    await expect(gate.run(async () => { throw new Error("offline"); })).rejects.toThrow("offline");
    expect(gate.busy).toBe(false);
    expect(await gate.run(async () => "ok")).toBe("ok");
  });
});
