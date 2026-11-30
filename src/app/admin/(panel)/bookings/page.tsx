"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  Archive,
  CalendarDays,
  Mail,
  Phone,
  Send,
  Trash2,
  Users,
} from "lucide-react";
import { adminFetch } from "@/lib/admin-client";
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

type Booking = {
  id: string;
  name: string;
  email: string;
  phone: string;
  tourId: string;
  tourName: string;
  countryName: string;
  guests: number;
  startDate: string;
  notes: string;
  estimateUsd: number;
  status: string;
  replySubject: string | null;
  replyBody: string | null;
  repliedAt: string | null;
  createdAt: string;
};

function statusTone(status: string): "info" | "success" | "warn" | "neutral" {
  if (status === "new") return "info";
  if (status === "replied") return "success";
  if (status === "archived") return "neutral";
  return "warn";
}

function formatMoney(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Booking | null>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await adminFetch<Booking[]>("/api/admin/bookings");
    if (res.ok) setBookings(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return bookings;
    return bookings.filter((b) =>
      [b.name, b.email, b.phone, b.tourName, b.countryName, b.status, b.notes]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [bookings, query]);

  function openBooking(booking: Booking) {
    setSelected(booking);
    setSubject(
      booking.replySubject || `Re: Your booking request — ${booking.tourName}`,
    );
    setBody(
      booking.replyBody ||
        `Hi ${booking.name.split(" ")[0] || booking.name},\n\nThank you for requesting ${booking.tourName}. We are checking availability for ${booking.guests} traveler${booking.guests === 1 ? "" : "s"} starting ${booking.startDate.slice(0, 10)}.\n\nWe will confirm permits, lodging options, and a clear quote shortly.\n\nWarm regards,\nPeniel-Que Travels`,
    );
    if (booking.status === "new") {
      void adminFetch(`/api/admin/bookings/${booking.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "reviewed" }),
      }).then((res) => {
        if (res.ok) {
          setBookings((prev) =>
            prev.map((b) =>
              b.id === booking.id ? { ...b, status: "reviewed" } : b,
            ),
          );
          setSelected((prev) =>
            prev && prev.id === booking.id ? { ...prev, status: "reviewed" } : prev,
          );
        }
      });
    }
  }

  async function sendReply(event: FormEvent) {
    event.preventDefault();
    if (!selected) return;
    setSaving(true);
    const res = await adminFetch<{ mailto: string; booking: Booking }>(
      `/api/admin/bookings/${selected.id}`,
      {
        method: "PATCH",
        body: JSON.stringify({ subject, body }),
      },
    );
    setSaving(false);
    if (!res.ok) {
      setMessage(res.error);
      return;
    }
    setBookings((prev) =>
      prev.map((b) => (b.id === selected.id ? { ...b, ...res.data.booking } : b)),
    );
    setSelected({ ...selected, ...res.data.booking });
    setMessage("Reply saved — opening your email client");
    window.location.href = res.data.mailto;
  }

  async function archiveBooking(id: string) {
    const res = await adminFetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "archived" }),
    });
    if (res.ok) {
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: "archived" } : b)),
      );
      setSelected((prev) =>
        prev && prev.id === id ? { ...prev, status: "archived" } : prev,
      );
      setMessage("Booking archived");
    }
  }

  async function removeBooking(id: string) {
    if (!window.confirm("Delete this booking request?")) return;
    const res = await adminFetch(`/api/admin/bookings/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setBookings((prev) => prev.filter((b) => b.id !== id));
      setSelected(null);
      setMessage("Booking deleted");
    }
  }

  return (
    <div>
      <PageHeader
        title="Bookings"
        subtitle="See who requested a trip, review guest details, and reply by email."
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search guests, tours, emails…"
        />
        <Badge tone="info">
          {bookings.filter((b) => b.status === "new").length} new
        </Badge>
      </div>

      {loading ? (
        <SkeletonRows count={5} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No booking requests yet"
          hint="When guests submit the book form, their details appear here."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((booking) => (
            <Card key={booking.id} className="!p-0 overflow-hidden">
              <button
                type="button"
                onClick={() => openBooking(booking)}
                className="flex w-full flex-col gap-3 px-5 py-4 text-left transition hover:bg-[var(--admin-soft)] sm:flex-row sm:items-center"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b1a12] text-sm font-bold uppercase text-[#d4b483]">
                  {booking.name.slice(0, 2)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-semibold text-[var(--admin-ink)]">
                      {booking.name}
                    </p>
                    <Badge tone={statusTone(booking.status)}>{booking.status}</Badge>
                  </div>
                  <p className="mt-0.5 truncate text-sm text-[var(--admin-muted)]">
                    {booking.tourName}
                    {booking.countryName ? ` · ${booking.countryName}` : ""}
                  </p>
                  <p className="mt-1 truncate text-xs text-[var(--admin-faint)]0">
                    {booking.email}
                    {booking.phone ? ` · ${booking.phone}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-3 text-xs text-[var(--admin-muted)] sm:flex-col sm:items-end sm:gap-1">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays size={12} />
                    {booking.startDate.slice(0, 10)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users size={12} />
                    {booking.guests} guest{booking.guests === 1 ? "" : "s"}
                  </span>
                  {booking.estimateUsd > 0 ? (
                    <span className="font-semibold text-[#5c4a28]">
                      {formatMoney(booking.estimateUsd)}
                    </span>
                  ) : null}
                </div>
              </button>
            </Card>
          ))}
        </div>
      )}

      <SlideOver
        open={Boolean(selected)}
        title={selected ? `Booking · ${selected.name}` : "Booking"}
        onClose={() => setSelected(null)}
        wide
      >
        {selected ? (
          <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[var(--admin-soft)] px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--admin-faint)]0">
                  Guest
                </p>
                <p className="mt-1 font-semibold">{selected.name}</p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-[var(--admin-muted)]">
                  <Mail size={13} /> {selected.email}
                </p>
                {selected.phone ? (
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-[var(--admin-muted)]">
                    <Phone size={13} /> {selected.phone}
                  </p>
                ) : null}
              </div>
              <div className="rounded-xl bg-[var(--admin-soft)] px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--admin-faint)]0">
                  Trip
                </p>
                <p className="mt-1 font-semibold">{selected.tourName}</p>
                <p className="mt-1 text-sm text-[var(--admin-muted)]">
                  {selected.countryName || "East Africa"} ·{" "}
                  {selected.startDate.slice(0, 10)}
                </p>
                <p className="mt-1 text-sm text-[var(--admin-muted)]">
                  {selected.guests} traveler{selected.guests === 1 ? "" : "s"}
                  {selected.estimateUsd > 0
                    ? ` · est. ${formatMoney(selected.estimateUsd)}`
                    : ""}
                </p>
              </div>
            </div>

            {selected.notes ? (
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--admin-faint)]">
                  Guest notes
                </p>
                <p className="whitespace-pre-wrap rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] px-4 py-3 text-sm leading-relaxed text-[var(--admin-ink)]">
                  {selected.notes}
                </p>
              </div>
            ) : null}

            <form onSubmit={sendReply} className="space-y-3 border-t border-[var(--admin-border)] pt-5">
              <p className="text-sm font-semibold text-[var(--admin-ink)]">Reply by email</p>
              <Field label="Subject">
                <input
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className={fieldClass}
                />
              </Field>
              <Field label="Message">
                <textarea
                  required
                  rows={8}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className={fieldClass}
                />
              </Field>
              <p className="text-xs text-[var(--admin-faint)]">
                Saves the reply here, then opens your email app addressed to{" "}
                <span className="font-medium text-[var(--admin-ink)]">{selected.email}</span>.
              </p>
              <div className="flex flex-wrap gap-2">
                <AdminButton type="submit" loading={saving}>
                  <Send size={14} /> Send reply
                </AdminButton>
                <AdminButton
                  type="button"
                  variant="soft"
                  onClick={() => archiveBooking(selected.id)}
                >
                  <Archive size={14} /> Archive
                </AdminButton>
                <AdminButton
                  type="button"
                  variant="danger"
                  onClick={() => removeBooking(selected.id)}
                >
                  <Trash2 size={14} /> Delete
                </AdminButton>
              </div>
            </form>
          </div>
        ) : null}
      </SlideOver>

      <Toast message={message} onClose={() => setMessage(null)} />
    </div>
  );
}
