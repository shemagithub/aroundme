"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { adminFetch } from "@/lib/admin-client";
import ImageField from "@/components/admin/ImageField";
import {
  AdminButton,
  Card,
  EmptyState,
  Field,
  PageHeader,
  SearchBar,
  SkeletonRows,
  SlideOver,
  Toast,
  fieldClass,
} from "@/components/admin/ui";

type Media = {
  id: string;
  path: string;
  label: string;
  category: string;
  alt: string;
};

const empty = { path: "", label: "", category: "general", alt: "" };

export default function AdminMediaPage() {
  const [items, setItems] = useState<Media[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await adminFetch<Media[]>("/api/admin/media");
    if (res.ok) setItems(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      [item.label, item.path, item.category].join(" ").toLowerCase().includes(q),
    );
  }, [items, query]);

  function openCreate() {
    setEditing(null);
    setForm(empty);
    setOpen(true);
  }

  function openEdit(item: Media) {
    setEditing(item.id);
    setForm({
      path: item.path,
      label: item.label,
      category: item.category,
      alt: item.alt,
    });
    setOpen(true);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = editing
      ? await adminFetch(`/api/admin/media/${editing}`, {
          method: "PUT",
          body: JSON.stringify(form),
        })
      : await adminFetch("/api/admin/media", {
          method: "POST",
          body: JSON.stringify(form),
        });
    setSaving(false);
    if (!res.ok) {
      setMessage(res.error);
      return;
    }
    setMessage(editing ? "Image updated" : "Image added");
    setOpen(false);
    await load();
  }

  async function remove(id: string) {
    if (!confirm("Remove this media record?")) return;
    const res = await adminFetch(`/api/admin/media/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMessage("Image removed");
      await load();
    }
  }

  return (
    <div>
      <PageHeader
        title="Images"
        subtitle="Media library paths used by tours and news."
        actions={
          <AdminButton variant="dark" onClick={openCreate}>
            <Plus size={16} /> Add image
          </AdminButton>
        }
      />

      <Card className="mb-4">
        <SearchBar value={query} onChange={setQuery} placeholder="Search images…" />
      </Card>

      {loading ? (
        <SkeletonRows />
      ) : filtered.length === 0 ? (
        <EmptyState title="No images found" />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <Card key={item.id} className="overflow-hidden p-0">
              <div className="relative aspect-[4/3] bg-[var(--admin-soft)]">
                <Image
                  src={item.path}
                  alt={item.alt || item.label}
                  fill
                  className="object-cover"
                  sizes="320px"
                />
              </div>
              <div className="flex items-start justify-between gap-2 p-4">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{item.label}</p>
                  <p className="truncate text-xs text-[var(--admin-faint)]0">{item.path}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-wide text-[var(--admin-faint)]">
                    {item.category}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="rounded-lg border border-[var(--admin-border)] p-2 text-[var(--admin-muted)] hover:bg-[var(--admin-soft)]"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <SlideOver
        open={open}
        title={editing ? "Edit image" : "Add image"}
        onClose={() => setOpen(false)}
      >
        <form onSubmit={onSubmit} className="space-y-3">
          <ImageField
            label="Image"
            value={form.path}
            onChange={(path) =>
              setForm((prev) => ({
                ...prev,
                path,
                label: prev.label || path.split("/").pop()?.replace(/\.[^.]+$/, "") || "",
              }))
            }
            category={form.category || "uploads"}
          />
          <Field label="Label">
            <input
              className={fieldClass}
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              required
            />
          </Field>
          <Field label="Category">
            <input
              className={fieldClass}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
          </Field>
          <Field label="Alt text">
            <input
              className={fieldClass}
              value={form.alt}
              onChange={(e) => setForm({ ...form, alt: e.target.value })}
            />
          </Field>
          <div className="flex justify-end pt-2">
            <AdminButton type="submit" variant="dark" loading={saving} disabled={!form.path}>
              {editing ? "Save changes" : "Add image"}
            </AdminButton>
          </div>
        </form>
      </SlideOver>

      <Toast message={message} onClose={() => setMessage(null)} />
    </div>
  );
}
