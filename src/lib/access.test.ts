import { describe, expect, it } from "vitest";
import { can, roleFor, type Action } from "./access";

const doc = { ownerId: "alice", sharedWith: ["bob"] };
const ALL: Action[] = ["read", "write", "share", "delete"];
const allowed = (userId: string) => ALL.filter((a) => can(roleFor(userId, doc), a));

describe("access rules", () => {
  it("owner can read, write, share and delete", () => {
    expect(roleFor("alice", doc)).toBe("owner");
    expect(allowed("alice")).toEqual(ALL);
  });

  it("shared user can read and write, but not share or delete", () => {
    expect(roleFor("bob", doc)).toBe("editor");
    expect(allowed("bob")).toEqual(["read", "write"]);
  });

  it("stranger can do nothing", () => {
    expect(roleFor("carol", doc)).toBeNull();
    expect(allowed("carol")).toEqual([]);
  });

  it("owner is still owner if also listed as shared", () => {
    expect(roleFor("alice", { ownerId: "alice", sharedWith: ["alice"] })).toBe("owner");
  });
});
