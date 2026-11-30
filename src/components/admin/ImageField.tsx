"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2, Upload } from "lucide-react";
import { Field, fieldClass, labelClass } from "@/components/admin/ui";

type ImageFieldProps = {
  label?: string;
  value: string;
  onChange: (path: string) => void;
  category?: string;
  className?: string;
};

export default function ImageField({
  label = "Image",
  value,
  onChange,
  category = "uploads",
  className = "",
}: ImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [urlDraft, setUrlDraft] = useState("");
  const [busy, setBusy] = useState<"upload" | "url" | null>(null);
  const [error, setError] = useState("");

  async function uploadFile(file: File) {
    setError("");
    setBusy("upload");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("category", category);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      onChange(data.path);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(null);
    }
  }

  async function importUrl() {
    const url = urlDraft.trim() || value.trim();
    if (!url) {
      setError("Paste an image URL or /images/… path first");
      return;
    }
    setError("");
    setBusy("url");
    try {
      // Local paths can be used directly without download
      if (url.startsWith("/images/") && !urlDraft.trim()) {
        onChange(url);
        setBusy(null);
        return;
      }
      if (url.startsWith("/images/")) {
        onChange(url);
        setUrlDraft("");
        setBusy(null);
        return;
      }
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, category }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed");
      onChange(data.path);
      setUrlDraft("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className={className}>
      <span className={labelClass}>{label}</span>
      <div className="overflow-hidden rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-soft)]">
        <div className="relative flex aspect-[16/9] items-center justify-center bg-[var(--admin-bg)]">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex flex-col items-center gap-2 text-[var(--admin-faint)]">
              <ImagePlus size={28} />
              <p className="text-xs">No image yet</p>
            </div>
          )}
          {busy ? (
            <div className="absolute inset-0 flex items-center justify-center bg-[var(--admin-card)]/70">
              <Loader2 className="animate-spin text-[#1f4d38]" size={22} />
            </div>
          ) : null}
        </div>

        <div className="space-y-3 p-3">
          <Field label="Image address">
            <input
              className={fieldClass}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/images/… or paste then Import URL"
            />
          </Field>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              className={fieldClass}
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              placeholder="Paste https://… to import"
            />
            <button
              type="button"
              onClick={importUrl}
              disabled={Boolean(busy)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#0b1a12] px-4 py-2.5 text-sm font-semibold text-[#d4b483] disabled:opacity-55"
            >
              <Link2 size={14} />
              {busy === "url" ? "Importing…" : "Import URL"}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={Boolean(busy)}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--admin-border)] bg-[var(--admin-card)] px-4 py-2 text-sm font-semibold text-[var(--admin-ink)] hover:bg-[var(--admin-soft)] disabled:opacity-55"
            >
              <Upload size={14} />
              {busy === "upload" ? "Uploading…" : "Upload image"}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void uploadFile(file);
                e.target.value = "";
              }}
            />
          </div>

          {error ? <p className="text-xs text-red-600">{error}</p> : null}
          <p className="text-[11px] text-[var(--admin-faint)]0">
            Upload a file, paste a full image URL to import, or type a local{" "}
            <code>/images/…</code> path.
          </p>
        </div>
      </div>
    </div>
  );
}
