/** Tiptap JSON → Markdown (export). Pure function, unit-tested with a round trip through the importer. */

type Mark = { type: string; attrs?: Record<string, unknown> };
type Node = { type: string; attrs?: Record<string, unknown>; content?: Node[]; text?: string; marks?: Mark[] };

const escape = (s: string) => s.replace(/([\\`*_[\]])/g, "\\$1");

function inline(nodes: Node[] = []): string {
  return nodes
    .map((n) => {
      if (n.type === "hardBreak") return "  \n";
      if (n.type !== "text") return inline(n.content);
      const marks = n.marks ?? [];
      const has = (t: string) => marks.some((m) => m.type === t);
      if (has("code")) return "`" + n.text + "`";
      let s = escape(n.text ?? "");
      if (has("bold")) s = `**${s}**`;
      if (has("italic")) s = `*${s}*`;
      if (has("strike")) s = `~~${s}~~`;
      if (has("underline")) s = `<u>${s}</u>`; // Markdown has no underline; HTML is widely supported
      const link = marks.find((m) => m.type === "link");
      if (link) s = `[${s}](${String(link.attrs?.href ?? "")})`;
      return s;
    })
    .join("");
}

function block(n: Node, indent = ""): string {
  switch (n.type) {
    case "heading":
      return `${"#".repeat(Number(n.attrs?.level ?? 1))} ${inline(n.content)}`;
    case "paragraph":
      return indent + inline(n.content);
    case "bulletList":
    case "orderedList": {
      const start = Number(n.attrs?.start ?? 1);
      return (n.content ?? [])
        .map((item, i) => {
          const marker = n.type === "orderedList" ? `${start + i}. ` : "- ";
          const pad = " ".repeat(marker.length);
          const [first, ...rest] = (item.content ?? []).map((c) => block(c, "").replace(/\n/g, `\n${indent}${pad}`));
          return [`${indent}${marker}${first ?? ""}`, ...rest.map((r) => `${indent}${pad}${r}`)].join("\n");
        })
        .join("\n");
    }
    case "blockquote":
      return (n.content ?? []).map((c) => block(c)).join("\n\n").split("\n").map((l) => `> ${l}`.trimEnd()).join("\n");
    case "codeBlock":
      return "```\n" + (n.content ?? []).map((c) => c.text ?? "").join("") + "\n```";
    case "horizontalRule":
      return "---";
    default:
      return inline(n.content);
  }
}

export function docToMarkdown(doc: { content?: Node[] }, title?: string): string {
  const body = (doc.content ?? []).map((n) => block(n)).filter((b) => b.trim().length > 0).join("\n\n");
  const firstIsTitle = doc.content?.[0]?.type === "heading" && inline(doc.content[0].content).trim() === (title ?? "").trim();
  return (title && !firstIsTitle ? `# ${title}\n\n` : "") + body + "\n";
}

export function fileNameFor(title: string, ext: string): string {
  const base = title.trim().replace(/[^\w\- ]+/g, "").replace(/\s+/g, "-").toLowerCase().slice(0, 60);
  return `${base || "document"}.${ext}`;
}
