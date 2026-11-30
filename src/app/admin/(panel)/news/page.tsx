"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { adminFetch } from "@/lib/admin-client";
import { bodyToEditorText, editorTextToBody } from "@/lib/blog-body";
import BlogEditor from "@/components/admin/BlogEditor";
import ImageField from "@/components/admin/ImageField";
import {
  AdminButton,
  Badge,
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

type Article = {
  id: string;
  title: string;
  excerpt: string;
  country: string;
  date: string;
  tag: string;
  image: string;
  readMinutes: number;
  relatedTourId: string | null;
  body: string[] | unknown;
  published: boolean;
  sortOrder: number;
};

const empty = {
  title: "",
  excerpt: "",
  country: "Rwanda",
  date: new Date().toISOString().slice(0, 10),
  tag: "Update",
  image: "/images/rwanda/hero.jpg",
  readMinutes: 3,
  relatedTourId: "",
  body: "",
  published: true,
  sortOrder: 0,
};

export default function AdminNewsPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await adminFetch<Article[]>("/api/admin/news");
    if (res.ok) setArticles(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter((a) =>
      [a.title, a.country, a.tag, a.excerpt].join(" ").toLowerCase().includes(q),
    );
  }, [articles, query]);

  function openCreate() {
    setEditing(null);
    setForm(empty);
    setOpen(true);
  }

  function openEdit(article: Article) {
    setEditing(article.id);
    setForm({
      title: article.title,
      excerpt: article.excerpt,
      country: article.country,
      date: article.date.slice(0, 10),
      tag: article.tag,
      image: article.image,
      readMinutes: article.readMinutes,
      relatedTourId: article.relatedTourId || "",
      body: bodyToEditorText(article.body),
      published: article.published,
      sortOrder: article.sortOrder,
    });
    setOpen(true);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      relatedTourId: form.relatedTourId || null,
      body: editorTextToBody(form.body),
    };
    const res = editing
      ? await adminFetch(`/api/admin/news/${editing}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        })
      : await adminFetch("/api/admin/news", {
          method: "POST",
          body: JSON.stringify(payload),
        });
    setSaving(false);
    if (!res.ok) {
      setMessage(res.error);
      return;
    }
    setMessage(editing ? "Article updated" : "Article created");
    setOpen(false);
    await load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this article?")) return;
    const res = await adminFetch(`/api/admin/news/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMessage("Article deleted");
      await load();
    }
  }

  return (
    <div>
      <PageHeader
        title="News"
        subtitle="Blog-style editor with live preview, cover upload, and in-story images."
        actions={
          <AdminButton variant="dark" onClick={openCreate}>
            <Plus size={16} /> New story
          </AdminButton>
        }
      />

      <Card className="mb-4">
        <SearchBar value={query} onChange={setQuery} placeholder="Search articles…" />
      </Card>

      {loading ? (
        <SkeletonRows />
      ) : filtered.length === 0 ? (
        <EmptyState title="No articles found" />
      ) : (
        <div className="space-y-3">
          {filtered.map((article) => (
            <Card key={article.id} className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={article.image}
                  alt=""
                  className="h-16 w-20 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <p className="font-semibold text-[var(--admin-ink)]">{article.title}</p>
                  <p className="mt-1 text-xs text-[var(--admin-faint)]">
                    {article.country} · {article.date.slice(0, 10)} · {article.tag}
                  </p>
                  <div className="mt-2">
                    <Badge tone={article.published ? "success" : "warn"}>
                      {article.published ? "Live" : "Draft"}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(article)}
                  className="rounded-lg border border-[var(--admin-border)] p-2 text-[var(--admin-muted)] hover:bg-[var(--admin-soft)]"
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => remove(article.id)}
                  className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <SlideOver
        open={open}
        title={editing ? "Edit story" : "New story"}
        onClose={() => setOpen(false)}
        xl
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title" className="sm:col-span-2">
              <input
                className={fieldClass}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </Field>
            <Field label="Excerpt" className="sm:col-span-2">
              <textarea
                className={`${fieldClass} min-h-[72px]`}
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              />
            </Field>
            <Field label="Country">
              <input
                className={fieldClass}
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
              />
            </Field>
            <Field label="Date">
              <input
                type="date"
                className={fieldClass}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </Field>
            <Field label="Tag">
              <input
                className={fieldClass}
                value={form.tag}
                onChange={(e) => setForm({ ...form, tag: e.target.value })}
              />
            </Field>
            <Field label="Read minutes">
              <input
                type="number"
                className={fieldClass}
                value={form.readMinutes}
                onChange={(e) => setForm({ ...form, readMinutes: Number(e.target.value) })}
              />
            </Field>
            <Field label="Related tour id">
              <input
                className={fieldClass}
                value={form.relatedTourId}
                onChange={(e) => setForm({ ...form, relatedTourId: e.target.value })}
              />
            </Field>
            <Field label="Published">
              <select
                className={fieldClass}
                value={form.published ? "yes" : "no"}
                onChange={(e) => setForm({ ...form, published: e.target.value === "yes" })}
              >
                <option value="yes">Live</option>
                <option value="no">Draft</option>
              </select>
            </Field>
          </div>

          <ImageField
            label="Cover image"
            value={form.image}
            onChange={(image) => setForm({ ...form, image })}
            category="news"
          />

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--admin-faint)]">
              Story editor
            </p>
            <BlogEditor
              value={form.body}
              onChange={(body) => setForm({ ...form, body })}
              coverImage={form.image}
              onCoverChange={(image) => setForm({ ...form, image })}
              title={form.title}
              category="news"
            />
          </div>

          <div className="flex justify-end">
            <AdminButton type="submit" variant="dark" loading={saving}>
              {editing ? "Save story" : "Publish story"}
            </AdminButton>
          </div>
        </form>
      </SlideOver>

      <Toast message={message} onClose={() => setMessage(null)} />
    </div>
  );
}
