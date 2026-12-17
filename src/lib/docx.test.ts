import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { docxToDoc, htmlToDoc } from "./docx";
import { ImportError } from "./import";

describe("docx import", () => {
  it("converts a real .docx (headings, marks incl. underline, both list types)", async () => {
    const bytes = new Uint8Array(readFileSync(new URL("../../samples/quarterly-report.docx", import.meta.url)));
    const { title, content } = await docxToDoc("quarterly-report.docx", bytes);
    expect(title).toBe("Quarterly report");
    expect(content.content!.map((n: { type: string }) => n.type)).toEqual([
      "paragraph", // the H1 became the title, so it's not repeated in the body
      "heading",
      "bulletList",
      "heading",
      "orderedList",
    ]);
    const json = JSON.stringify(content);
    for (const mark of ["bold", "italic", "underline"]) expect(json).toContain(`"type":"${mark}"`);
    expect(content.content![2].content).toHaveLength(2);
  });

  it("rejects a file that isn't a real .docx", async () => {
    await expect(docxToDoc("fake.docx", new TextEncoder().encode("not a zip"))).rejects.toBeInstanceOf(ImportError);
  });

  it("maps nested lists, links, line breaks and decodes entities", () => {
    const doc = htmlToDoc('<ul><li>Parent<ul><li>Child</li></ul></li></ul><p>A &amp; B<br />next <a href="https://x.dev">link</a></p>');
    const list = doc.content![0];
    expect(list.content[0].content.map((n: { type: string }) => n.type)).toEqual(["paragraph", "bulletList"]);
    expect(doc.content![1].content).toEqual([
      { type: "text", text: "A & B" },
      { type: "hardBreak" },
      { type: "text", text: "next " },
      { type: "text", text: "link", marks: [{ type: "link", attrs: { href: "https://x.dev" } }] },
    ]);
  });
});
