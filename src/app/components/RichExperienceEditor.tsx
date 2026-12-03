"use client";

import { useRef, useEffect } from "react";
import { Bold, Italic, List, RemoveFormatting } from "lucide-react";

interface RichExperienceEditorProps {
  initialHtml: string;
  onChange: (html: string) => void;
}

export function RichExperienceEditor({
  initialHtml,
  onChange,
}: RichExperienceEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  // Set initial HTML once on mount
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== initialHtml) {
      editorRef.current.innerHTML = initialHtml;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const execFormat = (command: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      {/* Formatting Toolbar */}
      <div className="flex items-center gap-1 border-b border-slate-200 bg-slate-100/80 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            execFormat("bold");
          }}
          title="Bold (Ctrl+B)"
          className="rounded-md p-1.5 text-slate-600 transition hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <Bold className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            execFormat("italic");
          }}
          title="Italic (Ctrl+I)"
          className="rounded-md p-1.5 text-slate-600 transition hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <Italic className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            execFormat("insertUnorderedList");
          }}
          title="Bullet List"
          className="rounded-md p-1.5 text-slate-600 transition hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <List className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            execFormat("removeFormat");
          }}
          title="Clear Formatting"
          className="rounded-md p-1.5 text-slate-600 transition hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <RemoveFormatting className="h-3.5 w-3.5" />
        </button>

        <span className="ml-auto text-[11px] text-slate-400">
          Select text to bold or add bullets
        </span>
      </div>

      {/* Editable Content Area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        className="resume-rich-content min-h-[120px] p-3 text-xs leading-relaxed text-slate-800 focus:outline-none dark:text-slate-200 [&_b]:text-slate-950 dark:[&_b]:text-white [&_strong]:text-slate-950 dark:[&_strong]:text-white"
      />
    </div>
  );
}
