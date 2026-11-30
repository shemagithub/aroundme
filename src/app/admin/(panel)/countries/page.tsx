"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { adminFetch } from "@/lib/admin-client";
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

type Country = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  heroImage: string;
  accent: string;
  sortOrder: number;
  published: boolean;
  _count?: { tours: number };
};

type CountryForm = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  heroImage: string;
  accent: string;
  sortOrder: number;
  published: boolean;
};

const emptyForm = (): CountryForm => ({
  id: "",
  name: "",
  tagline: "",
  description: "",
  heroImage: "/images/rwanda/hero.jpg",
  accent: "#1f4d38",
  sortOrder: 0,
  published: true,
});

function slugPreview(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 64);
}

export default function AdminCountriesPage() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [form, setForm] = useState<CountryForm | null>(null);
  const [editing, setEditing] = useState(false);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Country | null>(null);

  const load = useCallback(async () => {
    const res = await adminFetch<Country[]>("/api/admin/countries");
    if (res.ok) setCountries(res.data);
    else setError(res.error);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return countries;
    return countries.filter((c) =>
      [c.name, c.tagline, c.id, c.description].join(" ").toLowerCase().includes(q),
    );
  }, [countries, query]);

  function closeForm() {
    setForm(null);
    setEditing(false);
    setError(null);
  }

  function openCreate() {
    const nextSort =
      countries.reduce((max, c) => Math.max(max, c.sortOrder), -1) + 1;
    setEditing(false);
    setError(null);
    setForm({ ...emptyForm(), sortOrder: nextSort });
  }

  function openEdit(country: Country) {
    setEditing(true);
    setError(null);
    setForm({
      id: country.id,
      name: country.name,
      tagline: country.tagline,
      description: country.description,
      heroImage: country.heroImage,
      accent: country.accent,
      sortOrder: country.sortOrder,
      published: country.published,
    });
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form) return;

    const name = form.name.trim();
    if (!name) {
      setError("Country name is required");
      return;
    }

    const id = editing ? form.id : form.id.trim() || slugPreview(name);
    if (!id) {
      setError("Country id is required");
      return;
    }

    setSaving(true);
    setError(null);

    const payload = {
      ...form,
      name,
      id,
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      heroImage: form.heroImage.trim(),
      accent: form.accent.trim() || "#1f4d38",
    };

    const res = editing
      ? await adminFetch<Country>("/api/admin/countries", {
          method: "PUT",
          body: JSON.stringify(payload),
        })
      : await adminFetch<Country>("/api/admin/countries", {
          method: "POST",
          body: JSON.stringify(payload),
        });

    setSaving(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setMessage(editing ? `${name} updated` : `${name} added`);
    closeForm();
    await load();
  }

  async function togglePublished(country: Country) {
    const res = await adminFetch<Country>("/api/admin/countries", {
      method: "PUT",
      body: JSON.stringify({
        id: country.id,
        published: !country.published,
      }),
    });
    if (!res.ok) {
      setMessage(res.error);
      return;
    }
    setMessage(
      `${country.name} is now ${!country.published ? "live on the site" : "hidden"}`,
    );
    await load();
  }

  async function confirmRemove() {
    if (!confirmDelete) return;
    const country = confirmDelete;
    setDeletingId(country.id);
    setError(null);

    const res = await adminFetch<{ ok: boolean; deletedTours?: number }>(
      `/api/admin/countries/${encodeURIComponent(country.id)}`,
      { method: "DELETE" },
    );

    setDeletingId(null);
    setConfirmDelete(null);

    if (!res.ok) {
      setMessage(res.error);
      return;
    }

    const tours = res.data.deletedTours ?? 0;
    setMessage(
      tours > 0
        ? `${country.name} deleted (${tours} tour${tours === 1 ? "" : "s"} removed)`
        : `${country.name} deleted`,
    );
    if (form?.id === country.id) closeForm();
    await load();
  }

  const idHint = !editing && form ? form.id.trim() || slugPreview(form.name) : form?.id;

  return (
    <div>
      <PageHeader
        title="Countries"
        subtitle="Add, edit, hide, or delete destinations. Changes sync to Explore and the home wheel."
        actions={
          <AdminButton variant="dark" onClick={openCreate}>
            <Plus size={16} /> Add country
          </AdminButton>
        }
      />

      <Card className="mb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search countries…"
          />
          <p className="shrink-0 text-xs text-[var(--admin-faint)] sm:text-right">
            {countries.length} countr{countries.length === 1 ? "y" : "ies"}
          </p>
        </div>
      </Card>

      {loading ? (
        <SkeletonRows count={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={query ? "No matches" : "No countries yet"}
          hint={
            query
              ? "Try another search."
              : "Click Add country to create your first destination."
          }
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((country) => (
            <Card key={country.id} className="flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-[family-name:var(--font-display)] text-lg font-semibold">
                    {country.name}
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm text-[var(--admin-muted)]">
                    {country.tagline}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--admin-faint)]">id: {country.id}</p>
                </div>
                <Badge tone={country.published ? "success" : "warn"}>
                  {country.published ? "Live" : "Hidden"}
                </Badge>
              </div>

              <div className="mt-4 overflow-hidden rounded-xl bg-[var(--admin-soft)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={country.heroImage}
                  alt=""
                  className="h-28 w-full object-cover"
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Badge tone="info">{country._count?.tours ?? 0} tours</Badge>
                <span
                  className="inline-flex h-2.5 w-2.5 rounded-full"
                  style={{ background: country.accent }}
                  title={country.accent}
                />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[var(--admin-border)] pt-4">
                <button
                  type="button"
                  onClick={() => openEdit(country)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] px-2 py-2 text-xs font-semibold text-[var(--admin-ink)] hover:bg-[var(--admin-soft)]"
                >
                  <Pencil size={13} /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => togglePublished(country)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] px-2 py-2 text-xs font-semibold text-[var(--admin-ink)] hover:bg-[var(--admin-soft)]"
                >
                  {country.published ? <EyeOff size={13} /> : <Eye size={13} />}
                  {country.published ? "Hide" : "Show"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(country)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-2 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <SlideOver
        open={Boolean(form)}
        title={editing ? `Edit ${form?.name || "country"}` : "Add country"}
        onClose={closeForm}
        wide
      >
        {form ? (
          <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
            <Field label="Name" className="sm:col-span-2">
              <input
                className={fieldClass}
                value={form.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setForm((prev) =>
                    prev
                      ? {
                          ...prev,
                          name,
                          id: editing
                            ? prev.id
                            : prev.id && prev.id !== slugPreview(prev.name)
                              ? prev.id
                              : slugPreview(name),
                        }
                      : prev,
                  );
                }}
                placeholder="e.g. Kenya"
                required
              />
            </Field>

            {!editing ? (
              <Field label="Country id (URL slug)" className="sm:col-span-2">
                <input
                  className={fieldClass}
                  value={form.id}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      id: e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9-]+/g, "-")
                        .replace(/(^-|-$)/g, ""),
                    })
                  }
                  placeholder={slugPreview(form.name) || "kenya"}
                />
                <p className="mt-1 text-[11px] text-[var(--admin-faint)]0">
                  Used when linking tours. Auto-filled from the name.
                  {idHint ? (
                    <>
                      {" "}
                      Saving as <code className="text-[#5c4a28]">{idHint}</code>
                    </>
                  ) : null}
                </p>
              </Field>
            ) : (
              <div className="sm:col-span-2 rounded-xl bg-[var(--admin-soft)] px-3 py-2 text-xs text-[var(--admin-muted)]">
                Country id: <code className="font-semibold text-[var(--admin-ink)]">{form.id}</code>{" "}
                (cannot change after create)
              </div>
            )}

            <Field label="Tagline" className="sm:col-span-2">
              <input
                className={fieldClass}
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                placeholder="Short line under the country name"
              />
            </Field>

            <ImageField
              label="Hero image"
              value={form.heroImage}
              onChange={(heroImage) => setForm({ ...form, heroImage })}
              category={form.id || "countries"}
              className="sm:col-span-2"
            />

            <Field label="Accent color">
              <div className="flex gap-2">
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(form.accent) ? form.accent : "#1f4d38"}
                  onChange={(e) => setForm({ ...form, accent: e.target.value })}
                  className="h-11 w-12 cursor-pointer rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-1"
                />
                <input
                  className={fieldClass}
                  value={form.accent}
                  onChange={(e) => setForm({ ...form, accent: e.target.value })}
                  placeholder="#1f4d38"
                />
              </div>
            </Field>

            <Field label="Sort order">
              <input
                type="number"
                className={fieldClass}
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
              />
            </Field>

            <Field label="Description" className="sm:col-span-2">
              <textarea
                className={`${fieldClass} min-h-[100px]`}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="What travelers will experience here…"
              />
            </Field>

            <Field label="Visibility">
              <select
                className={fieldClass}
                value={form.published ? "yes" : "no"}
                onChange={(e) => setForm({ ...form, published: e.target.value === "yes" })}
              >
                <option value="yes">Live on site</option>
                <option value="no">Hidden</option>
              </select>
            </Field>

            {error ? (
              <p className="text-sm text-red-600 sm:col-span-2">{error}</p>
            ) : null}

            <div className="flex flex-wrap items-center justify-end gap-2 sm:col-span-2">
              <AdminButton type="button" variant="ghost" onClick={closeForm}>
                Cancel
              </AdminButton>
              <AdminButton type="submit" variant="dark" loading={saving}>
                {editing ? "Save changes" : "Add country"}
              </AdminButton>
            </div>
          </form>
        ) : null}
      </SlideOver>

      {confirmDelete ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center px-4">
          <button
            type="button"
            className="absolute inset-0 bg-[#0b1a12]/45"
            aria-label="Cancel delete"
            onClick={() => setConfirmDelete(null)}
          />
          <div className="relative w-full max-w-md rounded-3xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-6 shadow-2xl">
            <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--admin-ink)]">
              Delete {confirmDelete.name}?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--admin-muted)]0">
              This permanently removes the country from MySQL
              {(confirmDelete._count?.tours ?? 0) > 0
                ? ` and deletes ${confirmDelete._count?.tours} linked tour${
                    confirmDelete._count?.tours === 1 ? "" : "s"
                  }`
                : ""}
              . This cannot be undone.
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <AdminButton
                type="button"
                variant="ghost"
                onClick={() => setConfirmDelete(null)}
              >
                Cancel
              </AdminButton>
              <AdminButton
                type="button"
                variant="danger"
                loading={deletingId === confirmDelete.id}
                onClick={() => void confirmRemove()}
              >
                <Trash2 size={14} /> Delete country
              </AdminButton>
            </div>
          </div>
        </div>
      ) : null}

      <Toast message={message} onClose={() => setMessage(null)} />
    </div>
  );
}
