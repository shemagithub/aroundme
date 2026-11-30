"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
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

type Country = { id: string; name: string };
type Tour = {
  id: string;
  countryId: string;
  name: string;
  location: string;
  image: string;
  tag: string;
  priceFrom: number;
  duration: string;
  rating: number;
  reviews: number;
  difficulty: string;
  bestSeason: string;
  groupSize: string;
  highlights: string[] | unknown;
  summary: string;
  sortOrder: number;
  published: boolean;
  country?: { name: string };
};

const empty = {
  countryId: "rwanda",
  name: "",
  location: "",
  image: "/images/rwanda/hero.jpg",
  tag: "",
  priceFrom: 1000,
  duration: "",
  rating: 4.8,
  reviews: 0,
  difficulty: "Moderate",
  bestSeason: "",
  groupSize: "",
  highlights: "",
  summary: "",
  sortOrder: 0,
  published: true,
};

export default function AdminToursPage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [tRes, cRes] = await Promise.all([
      adminFetch<Tour[]>("/api/admin/tours"),
      adminFetch<Country[]>("/api/admin/countries"),
    ]);
    if (tRes.ok) setTours(tRes.data);
    if (cRes.ok) setCountries(cRes.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tours;
    return tours.filter((t) =>
      [t.name, t.location, t.tag, t.country?.name, t.countryId]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [tours, query]);

  function openCreate() {
    setEditing(null);
    setForm({ ...empty, countryId: countries[0]?.id || "rwanda" });
    setOpen(true);
  }

  function openEdit(tour: Tour) {
    setEditing(tour.id);
    setForm({
      countryId: tour.countryId,
      name: tour.name,
      location: tour.location,
      image: tour.image,
      tag: tour.tag,
      priceFrom: tour.priceFrom,
      duration: tour.duration,
      rating: tour.rating,
      reviews: tour.reviews,
      difficulty: tour.difficulty,
      bestSeason: tour.bestSeason,
      groupSize: tour.groupSize,
      highlights: Array.isArray(tour.highlights)
        ? (tour.highlights as string[]).join("\n")
        : "",
      summary: tour.summary,
      sortOrder: tour.sortOrder,
      published: tour.published,
    });
    setOpen(true);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, highlights: form.highlights };
    const res = editing
      ? await adminFetch(`/api/admin/tours/${editing}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        })
      : await adminFetch("/api/admin/tours", {
          method: "POST",
          body: JSON.stringify(payload),
        });
    setSaving(false);
    if (!res.ok) {
      setMessage(res.error);
      return;
    }
    setMessage(editing ? "Tour updated" : "Tour created");
    setOpen(false);
    await load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this tour?")) return;
    const res = await adminFetch(`/api/admin/tours/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMessage("Tour deleted");
      await load();
    }
  }

  return (
    <div>
      <PageHeader
        title="Tours"
        subtitle="Control Explore catalog and home experience tours."
        actions={
          <AdminButton variant="dark" onClick={openCreate}>
            <Plus size={16} /> Add tour
          </AdminButton>
        }
      />

      <Card className="mb-4">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search tours, tags, countries…"
        />
      </Card>

      {loading ? (
        <SkeletonRows count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState title="No tours found" hint="Try another search or add a tour." />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-[var(--admin-soft)] text-xs uppercase tracking-[0.08em] text-[var(--admin-faint)]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Tour</th>
                  <th className="px-3 py-3 font-semibold">Country</th>
                  <th className="px-3 py-3 font-semibold">Price</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((tour) => (
                  <tr key={tour.id} className="border-t border-[#14261c]/06 hover:bg-[var(--admin-soft)]">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[var(--admin-ink)]">{tour.name}</p>
                      <p className="text-xs text-[var(--admin-faint)]0">{tour.tag} · {tour.duration}</p>
                    </td>
                    <td className="px-3 py-3.5 text-[var(--admin-ink)]0">
                      {tour.country?.name || tour.countryId}
                    </td>
                    <td className="px-3 py-3.5 font-medium">${tour.priceFrom}</td>
                    <td className="px-3 py-3.5">
                      <Badge tone={tour.published ? "success" : "warn"}>
                        {tour.published ? "Live" : "Hidden"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(tour)}
                          className="rounded-lg border border-[var(--admin-border)] p-2 text-[var(--admin-muted)] hover:bg-[var(--admin-soft)]"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(tour.id)}
                          className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <SlideOver
        open={open}
        title={editing ? "Edit tour" : "Add tour"}
        onClose={() => setOpen(false)}
        wide
      >
        <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
          <Field label="Name" className="sm:col-span-2">
            <input
              className={fieldClass}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </Field>
          <Field label="Country">
            <select
              className={fieldClass}
              value={form.countryId}
              onChange={(e) => setForm({ ...form, countryId: e.target.value })}
            >
              {countries.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Location">
            <input
              className={fieldClass}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </Field>
          <ImageField
            label="Tour image"
            value={form.image}
            onChange={(image) => setForm({ ...form, image })}
            category={form.countryId || "tours"}
            className="sm:col-span-2"
          />
          <Field label="Tag">
            <input
              className={fieldClass}
              value={form.tag}
              onChange={(e) => setForm({ ...form, tag: e.target.value })}
            />
          </Field>
          <Field label="Price from (USD)">
            <input
              type="number"
              className={fieldClass}
              value={form.priceFrom}
              onChange={(e) => setForm({ ...form, priceFrom: Number(e.target.value) })}
            />
          </Field>
          <Field label="Duration">
            <input
              className={fieldClass}
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
            />
          </Field>
          <Field label="Difficulty">
            <select
              className={fieldClass}
              value={form.difficulty}
              onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
            >
              <option>Easy</option>
              <option>Moderate</option>
              <option>Challenging</option>
            </select>
          </Field>
          <Field label="Best season">
            <input
              className={fieldClass}
              value={form.bestSeason}
              onChange={(e) => setForm({ ...form, bestSeason: e.target.value })}
            />
          </Field>
          <Field label="Group size">
            <input
              className={fieldClass}
              value={form.groupSize}
              onChange={(e) => setForm({ ...form, groupSize: e.target.value })}
            />
          </Field>
          <Field label="Rating">
            <input
              type="number"
              step="0.1"
              className={fieldClass}
              value={form.rating}
              onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
            />
          </Field>
          <Field label="Reviews">
            <input
              type="number"
              className={fieldClass}
              value={form.reviews}
              onChange={(e) => setForm({ ...form, reviews: Number(e.target.value) })}
            />
          </Field>
          <Field label="Highlights (one per line)" className="sm:col-span-2">
            <textarea
              className={`${fieldClass} min-h-[88px]`}
              value={form.highlights}
              onChange={(e) => setForm({ ...form, highlights: e.target.value })}
            />
          </Field>
          <Field label="Summary" className="sm:col-span-2">
            <textarea
              className={`${fieldClass} min-h-[88px]`}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
            />
          </Field>
          <Field label="Published">
            <select
              className={fieldClass}
              value={form.published ? "yes" : "no"}
              onChange={(e) => setForm({ ...form, published: e.target.value === "yes" })}
            >
              <option value="yes">Yes — live</option>
              <option value="no">No — hidden</option>
            </select>
          </Field>
          <div className="flex items-end justify-end sm:col-span-2">
            <AdminButton type="submit" variant="dark" loading={saving}>
              {editing ? "Save changes" : "Create tour"}
            </AdminButton>
          </div>
        </form>
      </SlideOver>

      <Toast message={message} onClose={() => setMessage(null)} />
    </div>
  );
}
