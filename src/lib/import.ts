import { marked, type Token, type Tokens } from "marked";
import type { TiptapDoc } from "./validation";

/** File import: .txt / .md → Tiptap JSON. Pure functions (no DOM), unit-tested. */

import { MAX_UPLOAD_BYTES, SUPPORTED_LABEL } from "./upload-rules";
export { MAX_UPLOAD_BYTES } from "./upload-rules";

type Node = { type: string; attrs?: Record<string, unknown>; content?: Node[]; text?: string; marks?: Mark[] };
type Mark = { type: string; attrs?: Record<string, unknown> };

export class ImportError extends Error {}

export function kindOf(filename: string): "text" | "markdown" | null {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".txt")) return "text";
  if (lower.endsWith(".md") || lower.endsWith(".markdown")) return "markdown";
  return null;
}

/** Validates name/size/encoding; returns the decoded text. */
export function readUpload(filename: string, bytes: Uint8Array): { kind: "text" | "markdown"; text: string } {
  const kind = kindOf(filename);
  if (!kind) throw new ImportError(`“${filename}” isn't supported. Upload a ${SUPPORTED_LABEL} file.`);
  if (bytes.byteLength === 0) throw new ImportError("That file is empty.");
  if (bytes.byteLength > MAX_UPLOAD_BYTES) throw new ImportError("That file is too large. The limit is 1 MB.");
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new ImportError("That file isn't valid UTF-8 text.");
  }
  if (text.includes("\u0000")) throw new ImportError("That file looks like binary data, not text.");
  text = text.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  if (text.trim().length === 0) throw new ImportError("That file has no text in it.");
  return { kind, text };
}

const para = (content: Node[] = []): Node => (content.length ? { type: "paragraph", content } : { type: "paragraph" });

/** Plain text: blank lines separate paragraphs; single newlines become line breaks. */
export function textToDoc(text: string): TiptapDoc {
  const blocks = text.split(/\n\s*\n/).map((b) => b.replace(/\s+$/, "")).filter((b) => b.trim().length > 0);
  const content = blocks.map((block) => {
    const lines = block.split("\n");
    const inline: Node[] = [];
    lines.forEach((line, i) => {
      if (i > 0) inline.push({ type: "hardBreak" });
      if (line.length) inline.push({ type: "text", text: line });
    });
    return para(inline);
  });
  return { type: "doc", content: content.length ? content : [para()] };
}

function inline(tokens: Token[] | undefined, marks: Mark[] = []): Node[] {
  const out: Node[] = [];
  for (const t of tokens ?? []) {
    switch (t.type) {
      case "strong":
        out.push(...inline((t as Tokens.Strong).tokens, [...marks, { type: "bold" }]));
        break;
      case "em":
        out.push(...inline((t as Tokens.Em).tokens, [...marks, { type: "italic" }]));
        break;
      case "del":
        out.push(...inline((t as Tokens.Del).tokens, [...marks, { type: "strike" }]));
        break;
      case "codespan":
        out.push(textNode(decode((t as Tokens.Codespan).text), [...marks, { type: "code" }]));
        break;
      case "link":
        out.push(...inline((t as Tokens.Link).tokens, [...marks, { type: "link", attrs: { href: (t as Tokens.Link).href } }]));
        break;
      case "br":
        out.push({ type: "hardBreak" });
        break;
      case "text": {
        const tt = t as Tokens.Text;
        if (tt.tokens?.length) out.push(...inline(tt.tokens, marks));
        else out.push(textNode(decode(tt.text), marks));
        break;
      }
      default: // escape, html, image… → keep the visible text
        if ("text" in t && typeof t.text === "string") out.push(textNode(decode(t.text), marks));
    }
  }
  return out.filter((n) => n.type !== "text" || (n.text ?? "").length > 0);
}

function textNode(text: string, marks: Mark[]): Node {
  return marks.length ? { type: "text", text, marks } : { type: "text", text };
}

/** marked HTML-escapes text in tokens; undo the common entities. */
function decode(s: string): string {
  return s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

function blocks(tokens: Token[]): Node[] {
  const out: Node[] = [];
  for (const t of tokens) {
    switch (t.type) {
      case "heading": {
        const h = t as Tokens.Heading;
        // The toolbar offers H1/H2; deeper headings become H2 so they stay editable with the same controls.
        out.push({ type: "heading", attrs: { level: Math.min(h.depth, 2) }, content: inline(h.tokens) });
        break;
      }
      case "paragraph":
        out.push(para(inline((t as Tokens.Paragraph).tokens)));
        break;
      case "text": // loose text inside list items
        out.push(para(inline((t as Tokens.Text).tokens ?? [t])));
        break;
      case "list": {
        const l = t as Tokens.List;
        out.push({
          type: l.ordered ? "orderedList" : "bulletList",
          ...(l.ordered && typeof l.start === "number" && l.start !== 1 ? { attrs: { start: l.start } } : {}),
          content: l.items.map((item) => {
            const inner = blocks(item.tokens);
            return { type: "listItem", content: inner.length ? inner : [para()] };
          }),
        });
        break;
      }
      case "blockquote":
        out.push({ type: "blockquote", content: blocks((t as Tokens.Blockquote).tokens) });
        break;
      case "code": {
        const text = (t as Tokens.Code).text;
        out.push({ type: "codeBlock", content: text ? [{ type: "text", text }] : [] });
        break;
      }
      case "hr":
        out.push({ type: "horizontalRule" });
        break;
      case "space":
        break;
      default:
        if ("text" in t && typeof t.text === "string" && t.text.trim()) out.push(para([{ type: "text", text: t.text }]));
    }
  }
  return out;
}

export function markdownToDoc(md: string): TiptapDoc {
  const content = blocks(marked.lexer(md, { gfm: true }));
  return { type: "doc", content: content.length ? content : [para()] };
}

/** Title: first H1 in Markdown, else the file name without its extension. */
export function titleFor(filename: string, kind: "text" | "markdown", text: string): string {
  if (kind === "markdown") {
    const h1 = text.match(/^#\s+(.+?)\s*#*\s*$/m);
    if (h1) return h1[1].replace(/[*_`]/g, "").trim().slice(0, 200);
  }
  const base = filename.replace(/\.[^.]+$/, "").trim();
  return (base || "Imported document").slice(0, 200);
}

/** If the doc opens with an H1 that became the title, drop it so the title isn't shown twice. Export adds it back. */
export function withoutTitleHeading(doc: TiptapDoc, title: string): TiptapDoc {
  const [first, ...rest] = (doc.content ?? []) as Node[];
  const text = (n: Node): string => (n.text ?? "") + (n.content ?? []).map(text).join("");
  if (first?.type === "heading" && first.attrs?.level === 1 && text(first).replace(/[*_`]/g, "").trim() === title) {
    return { ...doc, content: rest.length ? rest : [para()] };
  }
  return doc;
}

export function importFile(filename: string, bytes: Uint8Array): { title: string; content: TiptapDoc } {
  const { kind, text } = readUpload(filename, bytes);
  const title = titleFor(filename, kind, text);
  return { title, content: kind === "markdown" ? withoutTitleHeading(markdownToDoc(text), title) : textToDoc(text) };
}
