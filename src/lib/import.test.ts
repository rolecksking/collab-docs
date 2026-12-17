import { describe, expect, it } from "vitest";
import { ImportError, importFile, markdownToDoc, MAX_UPLOAD_BYTES, textToDoc } from "./import";

const enc = (s: string) => new TextEncoder().encode(s);

describe("text import", () => {
  it("splits paragraphs on blank lines and keeps single line breaks", () => {
    const doc = textToDoc("Line one\nLine two\n\nSecond para\r\n");
    expect(doc.content).toEqual([
      { type: "paragraph", content: [{ type: "text", text: "Line one" }, { type: "hardBreak" }, { type: "text", text: "Line two" }] },
      { type: "paragraph", content: [{ type: "text", text: "Second para" }] },
    ]);
  });

  it("uses the file name as the title", () => {
    expect(importFile("meeting notes.txt", enc("hello")).title).toBe("meeting notes");
  });
});

describe("markdown import", () => {
  const md = `# Project plan

Some **bold**, *italic* and \`code\` text with a [link](https://example.com).

## Tasks

- First
- Second with **bold**

1. One
2. Two

### Deep heading

> Quoted
`;
  const doc = markdownToDoc(md);
  const types = doc.content!.map((n: { type: string }) => n.type);

  it("maps block structure", () => {
    expect(types).toEqual(["heading", "paragraph", "heading", "bulletList", "orderedList", "heading", "blockquote"]);
    expect(doc.content![0]).toMatchObject({ attrs: { level: 1 }, content: [{ text: "Project plan" }] });
    expect(doc.content![2]).toMatchObject({ attrs: { level: 2 } });
    expect(doc.content![5]).toMatchObject({ attrs: { level: 2 } }); // ### capped to H2
  });

  it("maps inline marks", () => {
    const p = doc.content![1].content;
    expect(p).toContainEqual({ type: "text", text: "bold", marks: [{ type: "bold" }] });
    expect(p).toContainEqual({ type: "text", text: "italic", marks: [{ type: "italic" }] });
    expect(p).toContainEqual({ type: "text", text: "code", marks: [{ type: "code" }] });
    expect(p).toContainEqual({ type: "text", text: "link", marks: [{ type: "link", attrs: { href: "https://example.com" } }] });
  });

  it("maps list items with nested marks", () => {
    const list = doc.content![3];
    expect(list.content).toHaveLength(2);
    expect(JSON.stringify(list.content[1])).toContain('"marks":[{"type":"bold"}]');
  });

  it("uses the first H1 as the title, and decodes entities", () => {
    expect(importFile("x.md", enc("# Q&A *plan*\n\nTom & Jerry's \"notes\"")).title).toBe("Q&A plan");
    expect(JSON.stringify(markdownToDoc("Tom & Jerry's \"notes\""))).toContain(`Tom & Jerry's \\"notes\\"`);
  });
});

describe("title heading", () => {
  it("drops the opening H1 when it became the title, keeping the rest", () => {
    const { title, content } = importFile("x.md", enc("# Plan\n\nBody text\n\n# Another H1"));
    expect(title).toBe("Plan");
    expect(content.content!.map((n: { type: string }) => n.type)).toEqual(["paragraph", "heading"]);
  });
  it("keeps the H1 when the title came from the file name", () => {
    const { content } = importFile("notes.md", enc("Intro\n\n# Section"));
    expect(content.content!.map((n: { type: string }) => n.type)).toEqual(["paragraph", "heading"]);
  });
});

describe("upload validation", () => {
  const err = (name: string, bytes: Uint8Array) => {
    try {
      importFile(name, bytes);
      return "no error";
    } catch (e) {
      expect(e).toBeInstanceOf(ImportError);
      return (e as Error).message;
    }
  };

  it("rejects unsupported types", () => expect(err("report.pdf", enc("x"))).toMatch(/isn't supported/));
  it("rejects empty files", () => expect(err("a.txt", new Uint8Array())).toMatch(/empty/));
  it("rejects whitespace-only files", () => expect(err("a.md", enc("  \n\n "))).toMatch(/no text/));
  it("rejects oversized files", () => expect(err("a.txt", new Uint8Array(MAX_UPLOAD_BYTES + 1).fill(97))).toMatch(/too large/));
  it("rejects invalid UTF-8", () => expect(err("a.txt", new Uint8Array([0xff, 0xfe, 0xfd]))).toMatch(/UTF-8/));
  it("rejects binary disguised as text", () => expect(err("a.txt", enc("abc\u0000def"))).toMatch(/binary/));
  it("accepts .markdown and is case-insensitive", () => expect(err("NOTES.MARKDOWN", enc("# Hi"))).toBe("no error"));
});
