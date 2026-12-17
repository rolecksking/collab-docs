import mammoth from "mammoth";
import { parse, NodeType, type HTMLElement, type Node as HtmlNode } from "node-html-parser";
import { ImportError, withoutTitleHeading } from "./import";
import type { TiptapDoc } from "./validation";

/**
 * .docx → Tiptap JSON (stretch goal).
 * mammoth turns Word's structure into simple semantic HTML (headings, lists, bold/italic/underline);
 * we walk that HTML with a DOM-free parser and map it to Tiptap nodes.
 * Not kept: images, tables (flattened to text rows), colours, fonts, comments, tracked changes.
 */

type Node = { type: string; attrs?: Record<string, unknown>; content?: Node[]; text?: string; marks?: Mark[] };
type Mark = { type: string; attrs?: Record<string, unknown> };

const INLINE_MARKS: Record<string, Mark> = {
  strong: { type: "bold" },
  b: { type: "bold" },
  em: { type: "italic" },
  i: { type: "italic" },
  u: { type: "underline" },
  s: { type: "strike" },
  del: { type: "strike" },
  code: { type: "code" },
};

const para = (content: Node[] = []): Node => (content.length ? { type: "paragraph", content } : { type: "paragraph" });
const isEl = (n: HtmlNode): n is HTMLElement => n.nodeType === NodeType.ELEMENT_NODE;
const tag = (n: HTMLElement) => n.tagName.toLowerCase();

function inline(nodes: HtmlNode[], marks: Mark[] = []): Node[] {
  const out: Node[] = [];
  for (const n of nodes) {
    if (n.nodeType === NodeType.TEXT_NODE) {
      const text = n.text.replace(/\s+/g, " ");
      if (text) out.push(marks.length ? { type: "text", text, marks } : { type: "text", text });
      continue;
    }
    if (!isEl(n)) continue;
    const t = tag(n);
    if (t === "br") out.push({ type: "hardBreak" });
    else if (t === "img") continue; // images not supported
    else if (INLINE_MARKS[t]) out.push(...inline(n.childNodes, [...marks, INLINE_MARKS[t]]));
    else if (t === "a" && n.getAttribute("href")) out.push(...inline(n.childNodes, [...marks, { type: "link", attrs: { href: n.getAttribute("href") } }]));
    else out.push(...inline(n.childNodes, marks)); // span, sup, sub, a#anchor…
  }
  return out;
}

function trimEdges(nodes: Node[]): Node[] {
  const out = nodes.map((n) => ({ ...n }));
  if (out[0]?.type === "text") out[0].text = out[0].text!.replace(/^\s+/, "");
  const last = out[out.length - 1];
  if (last?.type === "text") last.text = last.text!.replace(/\s+$/, "");
  return out.filter((n) => n.type !== "text" || n.text);
}

function listItem(li: HTMLElement): Node {
  const content: Node[] = [];
  let pending: HtmlNode[] = [];
  const flush = () => {
    const inl = trimEdges(inline(pending));
    if (inl.length) content.push(para(inl));
    pending = [];
  };
  for (const c of li.childNodes) {
    if (isEl(c) && ["ul", "ol", "p"].includes(tag(c))) {
      flush();
      content.push(...blocks([c]));
    } else pending.push(c);
  }
  flush();
  return { type: "listItem", content: content.length ? content : [para()] };
}

function blocks(nodes: HtmlNode[]): Node[] {
  const out: Node[] = [];
  for (const n of nodes) {
    if (!isEl(n)) {
      const text = n.text.trim();
      if (text) out.push(para([{ type: "text", text }]));
      continue;
    }
    const t = tag(n);
    if (/^h[1-6]$/.test(t)) {
      const inl = trimEdges(inline(n.childNodes));
      if (inl.length) out.push({ type: "heading", attrs: { level: Math.min(Number(t[1]), 2) }, content: inl });
    } else if (t === "p") out.push(para(trimEdges(inline(n.childNodes))));
    else if (t === "ul" || t === "ol") {
      const items = n.childNodes.filter((c): c is HTMLElement => isEl(c) && tag(c) === "li").map(listItem);
      if (items.length) out.push({ type: t === "ol" ? "orderedList" : "bulletList", content: items });
    } else if (t === "blockquote") out.push({ type: "blockquote", content: blocks(n.childNodes) });
    else if (t === "pre") out.push({ type: "codeBlock", content: n.text ? [{ type: "text", text: n.text }] : [] });
    else if (t === "hr") out.push({ type: "horizontalRule" });
    else if (t === "table") {
      for (const row of n.querySelectorAll("tr")) {
        const cells = row.querySelectorAll("td,th").map((c) => c.text.trim()).filter(Boolean);
        if (cells.length) out.push(para([{ type: "text", text: cells.join(" | ") }]));
      }
    } else out.push(...blocks(n.childNodes)); // div, section…
  }
  return out;
}

export function htmlToDoc(html: string): TiptapDoc {
  const content = blocks(parse(html).childNodes).filter((n, i, all) => !(n.type === "paragraph" && !n.content && i === all.length - 1));
  return { type: "doc", content: content.length ? content : [para()] };
}

export async function docxToDoc(filename: string, bytes: Uint8Array): Promise<{ title: string; content: TiptapDoc }> {
  let html: string;
  try {
    const result = await mammoth.convertToHtml(
      { buffer: Buffer.from(bytes) },
      { styleMap: ["u => u"], convertImage: mammoth.images.imgElement(async () => ({ src: "" })) },
    );
    html = result.value;
  } catch {
    throw new ImportError("Couldn't read that .docx file. It may be damaged, or not a real Word document.");
  }
  const content = htmlToDoc(html);
  const hasText = JSON.stringify(content).includes('"text":"');
  if (!hasText) throw new ImportError("That .docx file has no text in it.");
  const h1 = parse(html).querySelector("h1")?.text.trim();
  const title = (h1 || filename.replace(/\.[^.]+$/, "").trim() || "Imported document").slice(0, 200);
  return { title, content: withoutTitleHeading(content, title) };
}
