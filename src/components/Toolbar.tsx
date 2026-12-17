"use client";

import { useEditorState, type Editor } from "@tiptap/react";

type Btn = { label: string; title: string; active: (e: Editor) => boolean; run: (e: Editor) => void; className?: string };

const BUTTONS: (Btn | "sep")[] = [
  { label: "B", title: "Bold (Ctrl+B)", className: "font-bold", active: (e) => e.isActive("bold"), run: (e) => e.chain().focus().toggleBold().run() },
  { label: "I", title: "Italic (Ctrl+I)", className: "italic", active: (e) => e.isActive("italic"), run: (e) => e.chain().focus().toggleItalic().run() },
  { label: "U", title: "Underline (Ctrl+U)", className: "underline", active: (e) => e.isActive("underline"), run: (e) => e.chain().focus().toggleUnderline().run() },
  "sep",
  { label: "H1", title: "Heading 1", active: (e) => e.isActive("heading", { level: 1 }), run: (e) => e.chain().focus().toggleHeading({ level: 1 }).run() },
  { label: "H2", title: "Heading 2", active: (e) => e.isActive("heading", { level: 2 }), run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run() },
  "sep",
  { label: "• List", title: "Bulleted list", active: (e) => e.isActive("bulletList"), run: (e) => e.chain().focus().toggleBulletList().run() },
  { label: "1. List", title: "Numbered list", active: (e) => e.isActive("orderedList"), run: (e) => e.chain().focus().toggleOrderedList().run() },
];

export function Toolbar({ editor }: { editor: Editor }) {
  // Re-render only when the active formatting changes (Tiptap v3 pattern).
  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => BUTTONS.map((b) => (b === "sep" ? false : b.active(e))),
  });

  return (
    <div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-1 border-b border-slate-200 px-3 py-2">
      {BUTTONS.map((b, i) =>
        b === "sep" ? (
          <span key={i} className="mx-1 h-5 w-px bg-slate-200" aria-hidden />
        ) : (
          <button
            key={b.label}
            type="button"
            title={b.title}
            aria-pressed={active[i]}
            onMouseDown={(ev) => ev.preventDefault()} // keep the editor selection
            onClick={() => b.run(editor)}
            className={`min-w-9 rounded-md px-2 py-1 text-sm transition-colors ${b.className ?? ""} ${
              active[i] ? "bg-indigo-100 text-indigo-800 ring-1 ring-indigo-300" : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            {b.label}
          </button>
        ),
      )}
    </div>
  );
}
