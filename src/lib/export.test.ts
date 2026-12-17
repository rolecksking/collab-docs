import { describe, expect, it } from "vitest";
import { docToMarkdown, fileNameFor } from "./export";
import { markdownToDoc } from "./import";

describe("markdown export", () => {
  const doc = {
    type: "doc",
    content: [
      { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Plan" }] },
      {
        type: "paragraph",
        content: [
          { type: "text", text: "Some " },
          { type: "text", text: "bold", marks: [{ type: "bold" }] },
          { type: "text", text: " and " },
          { type: "text", text: "italic", marks: [{ type: "italic" }] },
          { type: "text", text: " and " },
          { type: "text", text: "under", marks: [{ type: "underline" }] },
          { type: "text", text: " 2*3_x" },
        ],
      },
      { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Tasks" }] },
      {
        type: "bulletList",
        content: [
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "One" }] }] },
          {
            type: "listItem",
            content: [
              { type: "paragraph", content: [{ type: "text", text: "Two" }] },
              { type: "bulletList", content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Nested" }] }] }] },
            ],
          },
        ],
      },
      {
        type: "orderedList",
        content: ["First", "Second"].map((t) => ({ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: t }] }] })),
      },
    ],
  };

  it("writes headings, marks and lists as Markdown", () => {
    expect(docToMarkdown(doc, "Plan")).toBe(
      "# Plan\n\nSome **bold** and *italic* and <u>under</u> 2\\*3\\_x\n\n## Tasks\n\n- One\n- Two\n  - Nested\n\n1. First\n2. Second\n",
    );
  });

  it("adds the title as H1 when the doc doesn't start with it", () => {
    expect(docToMarkdown({ content: [{ type: "paragraph", content: [{ type: "text", text: "Hi" }] }] }, "Notes")).toBe("# Notes\n\nHi\n");
  });

  it("round-trips through the importer (structure and bold/italic preserved)", () => {
    const md = "# Plan\n\nSome **bold** and *italic*.\n\n## Tasks\n\n- One\n- Two\n\n1. First\n2. Second\n";
    expect(docToMarkdown(markdownToDoc(md))).toBe(md);
  });

  it("makes safe file names", () => {
    expect(fileNameFor("Q1 plan: draft/v2!", "md")).toBe("q1-plan-draftv2.md");
    expect(fileNameFor("   ", "md")).toBe("document.md");
  });
});
