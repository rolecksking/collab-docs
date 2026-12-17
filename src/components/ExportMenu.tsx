"use client";

import { useEffect, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { docToMarkdown, fileNameFor } from "@/lib/export";

/** Export the current document: Markdown download, or PDF via the browser's print dialog (print stylesheet shows only the page). */
export function ExportMenu({ editor, title }: { editor: Editor; title: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  function downloadMarkdown() {
    const md = docToMarkdown(editor.getJSON(), title);
    const url = URL.createObjectURL(new Blob([md], { type: "text/markdown;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: fileNameFor(title, "md") });
    a.click();
    URL.revokeObjectURL(url);
    setOpen(false);
  }

  function printPdf() {
    setOpen(false);
    setTimeout(() => window.print(), 50); // let the menu close first
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="focus-ring rounded-md px-2 py-1 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
      >
        Export ▾
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-30 mt-1 w-48 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 text-sm shadow-lg">
          <button role="menuitem" onClick={downloadMarkdown} className="focus-ring block w-full px-3 py-2 text-left hover:bg-slate-50">
            Markdown (.md)
          </button>
          <button role="menuitem" onClick={printPdf} className="focus-ring block w-full px-3 py-2 text-left hover:bg-slate-50">
            PDF (print dialog)
          </button>
        </div>
      )}
    </div>
  );
}
