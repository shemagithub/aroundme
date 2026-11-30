"use client";

import { useMemo, useRef, useState } from "react";
import {
  Bold,
  Heading2,
  ImagePlus,
  Link2,
  Loader2,
  Pilcrow,
  Upload,
} from "lucide-react";
import { parseBlogBody, insertImageMarkdown } from "@/lib/blog-body";
import { fieldClass, labelClass } from "@/components/admin/ui";

type BlogEditorProps = {
  value: string;
  onChange: (value: string) => void;
  coverImage?: string;
  onCoverChange?: (path: string) => void;
  title?: string;
  category?: string;
};

export default function BlogEditor({
  value,
  onChange,
  coverImage,
  onCoverChange,
  title = "Untitled story",
  category = "news",
}: BlogEditorProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [busy, setBusy] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"body" | "cover">("body");

  const blocks = useMemo(() => parseBlogBody(value), [value]);

  function wrapSelection(before: string, after = before) {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${before}${after}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || "text";
    const next =
      value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  function insertHeading() {
    const el = textareaRef.current;
    const chunk = "## Heading\n\n";
    if (!el) {
      onChange(`${value.trim()}\n\n${chunk}`);
      return;
    }
    const start = el.selectionStart;
    const next = value.slice(0, start) + chunk + value.slice(start);
    onChange(next);
  }

  function insertParagraphBreak() {
    onChange(`${value.trim()}\n\n`);
  }

  async function upload(file: File, target: "body" | "cover") {
    setError("");
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("category", category);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      if (target === "cover" && onCoverChange) onCoverChange(data.path);
      else onChange(insertImageMarkdown(value, data.path, file.name.replace(/\.[^.]+$/, "")));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  async function importUrl(target: "body" | "cover") {
    const url = urlDraft.trim();
    if (!url) {
      setError("Paste an image URL first");
      return;
    }
    setError("");
    setBusy(true);
    try {
      if (url.startsWith("/images/")) {
        if (target === "cover" && onCoverChange) onCoverChange(url);
        else onChange(insertImageMarkdown(value, url));
        setUrlDraft("");
        return;
      }
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, category }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed");
      if (target === "cover" && onCoverChange) onCoverChange(data.path);
      else onChange(insertImageMarkdown(value, data.path));
      setUrlDraft("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)]">
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--admin-border)] bg-[var(--admin-soft)] px-3 py-2">
        <button
          type="button"
          onClick={() => wrapSelection("**", "**")}
          className="rounded-lg p-2 text-[var(--admin-muted)] hover:bg-[var(--admin-card)]"
          title="Bold"
        >
          <Bold size={15} />
        </button>
        <button
          type="button"
          onClick={insertHeading}
          className="rounded-lg p-2 text-[var(--admin-muted)] hover:bg-[var(--admin-card)]"
          title="Heading"
        >
          <Heading2 size={15} />
        </button>
        <button
          type="button"
          onClick={insertParagraphBreak}
          className="rounded-lg p-2 text-[var(--admin-muted)] hover:bg-[var(--admin-card)]"
          title="New paragraph"
        >
          <Pilcrow size={15} />
        </button>
        <span className="mx-1 h-5 w-px bg-[#14261c]/10" />
        <button
          type="button"
          onClick={() => {
            setMode("body");
            fileRef.current?.click();
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1a12] px-3 py-1.5 text-xs font-semibold text-[#d4b483]"
        >
          <ImagePlus size={13} /> Insert image
        </button>
        {onCoverChange ? (
          <button
            type="button"
            onClick={() => {
              setMode("cover");
              coverRef.current?.click();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--admin-border)] bg-[var(--admin-card)] px-3 py-1.5 text-xs font-semibold"
          >
            <Upload size={13} /> Cover upload
          </button>
        ) : null}
        {busy ? <Loader2 size={14} className="animate-spin text-[#1f4d38]" /> : null}
      </div>

      <div className="grid lg:grid-cols-2">
        {/* Editor half */}
        <div className="border-b border-[var(--admin-border)] p-4 lg:border-b-0 lg:border-r">
          <p className={labelClass}>Write</p>
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`${fieldClass} min-h-[320px] resize-y font-mono text-[13px] leading-relaxed`}
            placeholder={"Write your story…\n\n## Section title\n\nParagraph text.\n\n![Caption](/images/…)\n\nBlank lines separate blocks."}
          />

          <div className="mt-3 space-y-2">
            <p className={labelClass}>Insert from URL</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                className={fieldClass}
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                placeholder="https://… or /images/…"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => importUrl("body")}
                  disabled={busy}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#0b1a12] px-3 py-2 text-xs font-semibold text-[#d4b483] sm:flex-none"
                >
                  <Link2 size={13} /> Into story
                </button>
                {onCoverChange ? (
                  <button
                    type="button"
                    onClick={() => importUrl("cover")}
                    disabled={busy}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--admin-border)] px-3 py-2 text-xs font-semibold sm:flex-none"
                  >
                    As cover
                  </button>
                ) : null}
              </div>
            </div>
            {error ? <p className="text-xs text-red-600">{error}</p> : null}
          </div>
        </div>

        {/* Preview half */}
        <div className="bg-[var(--admin-soft)] p-4">
          <p className={labelClass}>Preview</p>
          <article className="min-h-[320px] rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-5">
            {coverImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={coverImage}
                alt=""
                className="mb-4 h-40 w-full rounded-xl object-cover"
              />
            ) : null}
            <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[var(--admin-ink)]">
              {title || "Untitled story"}
            </h3>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-[var(--admin-ink)]">
              {blocks.length === 0 ? (
                <p className="text-[var(--admin-faint)]">Start writing to see a live preview.</p>
              ) : (
                blocks.map((block, i) => {
                  if (block.type === "heading") {
                    return (
                      <h4
                        key={`${block.text}-${i}`}
                        className="font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--admin-ink)]"
                      >
                        {block.text}
                      </h4>
                    );
                  }
                  if (block.type === "image") {
                    return (
                      <figure key={`${block.src}-${i}`} className="overflow-hidden rounded-xl">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={block.src} alt={block.alt} className="w-full object-cover" />
                        {block.alt ? (
                          <figcaption className="bg-[var(--admin-soft)] px-3 py-2 text-xs text-[var(--admin-muted)]">
                            {block.alt}
                          </figcaption>
                        ) : null}
                      </figure>
                    );
                  }
                  return (
                    <p key={`${block.text.slice(0, 20)}-${i}`}>
                      {block.text.split(/(\*\*[^*]+\*\*)/g).map((part, j) => {
                        const bold = part.match(/^\*\*([^*]+)\*\*$/);
                        if (bold) {
                          return <strong key={j}>{bold[1]}</strong>;
                        }
                        return <span key={j}>{part}</span>;
                      })}
                    </p>
                  );
                })
              )}
            </div>
          </article>
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void upload(file, mode === "cover" ? "cover" : "body");
          e.target.value = "";
        }}
      />
      <input
        ref={coverRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void upload(file, "cover");
          e.target.value = "";
        }}
      />
    </div>
  );
}
