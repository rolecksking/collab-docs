"use client";

import { useEditorState, type Editor } from "@tiptap/react";

type Btn = { label: string; tip: string; active: (e: Editor) => boolean; run: (e: Editor) => void; className?: string };

const GROUPS: Btn[][] = [
  [
    { label: "B", tip: "Bold · Ctrl+B", className: "font-bold", active: (e) => e.isActive("bold"), run: (e) => e.chain().focus().toggleBold().run() },
    { label: "I", tip: "Italic · Ctrl+I", className: "italic font-serif", active: (e) => e.isActive("italic"), run: (e) => e.chain().focus().toggleItalic().run() },
    { label: "U", tip: "Underline · Ctrl+U", className: "underline", active: (e) => e.isActive("underline"), run: (e) => e.chain().focus().toggleUnderline().run() },
  ],
  [
    { label: "• List", tip: "Bulleted list · Ctrl+Shift+8", active: (e) => e.isActive("bulletList"), run: (e) => e.chain().focus().toggleBulletList().run() },
    { label: "1. List", tip: "Numbered list · Ctrl+Shift+7", active: (e) => e.isActive("orderedList"), run: (e) => e.chain().focus().toggleOrderedList().run() },
  ],
];
const FLAT = GROUPS.flat();

// Text style dropdown. Shortcuts come from Tiptap: Ctrl+Alt+0 / 1 / 2.
type Style = "p" | "h1" | "h2";
const STYLES: { value: Style; label: string }[] = [
  { value: "p", label: "Normal text" },
  { value: "h1", label: "Heading 1" },
  { value: "h2", label: "Heading 2" },
];
const STYLE_TIP = "Text style · Ctrl+Alt+0 / 1 / 2";
function currentStyle(e: Editor): Style {
  if (e.isActive("heading", { level: 1 })) return "h1";
  if (e.isActive("heading", { level: 2 })) return "h2";
  return "p";
}
function applyStyle(e: Editor, s: Style) {
  const chain = e.chain().focus();
  if (s === "p") chain.setParagraph().run();
  else chain.setHeading({ level: s === "h1" ? 1 : 2 }).run();
}

export function Toolbar({ editor }: { editor: Editor }) {
  // Re-render only when the active formatting changes (Tiptap v3 pattern).
  const active = useEditorState({ editor, selector: ({ editor: e }) => FLAT.map((b) => b.active(e)) });
  const style = useEditorState({ editor, selector: ({ editor: e }) => currentStyle(e) });

  const styleSelect = (
    <span className="group relative flex items-center">
      <select
        aria-label={STYLE_TIP}
        value={style}
        onChange={(ev) => applyStyle(editor, ev.target.value as Style)}
        className="focus-ring h-8 w-32 cursor-pointer rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700 hover:bg-slate-50"
      >
        {STYLES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
      <span
        role="tooltip"
        className="pointer-events-none absolute left-1/2 top-full z-30 mt-1.5 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs text-white opacity-0 shadow-lg transition-opacity delay-300 group-hover:opacity-100 sm:block"
      >
        {STYLE_TIP}
      </span>
    </span>
  );

  return (
    <div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-0.5 py-1.5">
      {styleSelect}
      <span className="mx-1.5 h-5 w-px bg-slate-200" aria-hidden />
      {GROUPS.map((group, gi) => (
        <div key={gi} className="flex items-center gap-0.5">
          {gi > 0 && <span className="mx-1.5 h-5 w-px bg-slate-200" aria-hidden />}
          {group.map((b) => {
            const on = active[FLAT.indexOf(b)];
            return (
              <span key={b.label} className="group relative">
                <button
                  type="button"
                  aria-label={b.tip}
                  aria-pressed={on}
                  onMouseDown={(ev) => ev.preventDefault()} // keep the editor selection
                  onClick={() => b.run(editor)}
                  className={`focus-ring h-8 min-w-8 rounded-md px-2 text-sm transition-colors ${b.className ?? ""} ${
                    on ? "bg-indigo-100 text-indigo-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {b.label}
                </button>
                <span
                  role="tooltip"
                  className="pointer-events-none absolute left-1/2 top-full z-30 hidden sm:block mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs text-white opacity-0 shadow-lg transition-opacity delay-300 group-hover:opacity-100 group-focus-within:opacity-100"
                >
                  {b.tip}
                </span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
