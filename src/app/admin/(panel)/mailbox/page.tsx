"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Archive,
  CalendarCheck2,
  Copy,
  Filter,
  Forward,
  Inbox,
  Mail,
  MailOpen,
  MailWarning,
  MoreHorizontal,
  RotateCcw,
  Search,
  Send,
  Star,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { adminFetch } from "@/lib/admin-client";
import { Toast } from "@/components/admin/ui";

type MailBooking = {
  id: string;
  tourName: string;
  guests: number;
  startDate: string;
  estimateUsd: number;
  status: string;
} | null;

type InboxItem = {
  id: string;
  name: string;
  email: string;
  subject: string;
  destination: string;
  body: string;
  source: string;
  status: string;
  starred: boolean;
  bookingId: string | null;
  booking: MailBooking;
  replySubject: string | null;
  replyBody: string | null;
  repliedAt: string | null;
  createdAt: string;
};

type MailboxPayload = {
  messages: InboxItem[];
  counts: {
    total: number;
    unread: number;
    bookings: number;
    contacts: number;
    replied: number;
    archived: number;
    starred: number;
  };
};

type FolderId =
  | "inbox"
  | "unread"
  | "starred"
  | "replied"
  | "booking"
  | "contact"
  | "archived";

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return new Date(iso).toLocaleDateString();
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

function previewText(body: string, max = 90) {
  const clean = body.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max)}…` : clean;
}

function parseDetailLines(body: string) {
  const lines = body.split("\n").map((l) => l.trim()).filter(Boolean);
  const details: { label: string; value: string }[] = [];
  const paragraphs: string[] = [];
  for (const line of lines) {
    const match = line.match(/^([A-Za-z][A-Za-z\s/]+):\s*(.+)$/);
    if (match) {
      details.push({ label: match[1].trim(), value: match[2].trim() });
    } else {
      paragraphs.push(line);
    }
  }
  return { details, paragraphs };
}

function MessageBody({ body }: { body: string }) {
  const { details, paragraphs } = parseDetailLines(body);
  return (
    <div className="space-y-3">
      {paragraphs.map((p) => (
        <p
          key={p}
          className="text-[15px] font-medium leading-relaxed text-[var(--admin-ink-strong)]"
        >
          {p}
        </p>
      ))}
      {details.length > 0 ? (
        <dl className="overflow-hidden rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)]">
          {details.map((row) => (
            <div
              key={`${row.label}-${row.value}`}
              className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-[var(--admin-border)] px-3.5 py-2.5 last:border-b-0 sm:grid-cols-[9rem_1fr]"
            >
              <dt className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--admin-faint)]">
                {row.label}
              </dt>
              <dd className="text-sm font-semibold text-[var(--admin-ink-strong)]">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}

function openMailto(mailto: string) {
  const link = document.createElement("a");
  link.href = mailto;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function defaultReply(item: InboxItem) {
  const first = item.name.split(" ")[0] || item.name;
  return {
    subject: item.replySubject ||
      (item.subject.startsWith("Re:")
        ? item.subject
        : `Re: ${item.subject || "Your message"}`),
    body:
      item.replyBody ||
      `Hi ${first},\n\nThanks for writing to Peniel-Que Travels. We received your message and will help with next steps for ${item.destination || "your East Africa trip"}.\n\nWarm regards,\nPeniel-Que Travels`,
  };
}

export default function AdminMailboxPage() {
  const [messages, setMessages] = useState<InboxItem[]>([]);
  const [counts, setCounts] = useState({
    total: 0,
    unread: 0,
    bookings: 0,
    contacts: 0,
    replied: 0,
    archived: 0,
    starred: 0,
  });
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState<FolderId>("inbox");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const res = await adminFetch<MailboxPayload>("/api/admin/mailbox");
    if (res.ok) {
      setMessages(res.data.messages);
      setCounts(res.data.counts);
      setSelectedId((prev) => {
        if (prev && res.data.messages.some((m) => m.id === prev)) return prev;
        return res.data.messages.find((m) => m.status !== "archived")?.id ||
          res.data.messages[0]?.id ||
          null;
      });
    } else {
      setToast(res.error);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const filtered = useMemo(() => {
    let list = messages;
    if (folder === "inbox") list = list.filter((m) => m.status !== "archived");
    if (folder === "unread") list = list.filter((m) => m.status === "new");
    if (folder === "starred") list = list.filter((m) => m.starred);
    if (folder === "replied") list = list.filter((m) => m.status === "replied");
    if (folder === "booking") list = list.filter((m) => m.source === "booking");
    if (folder === "contact") list = list.filter((m) => m.source === "contact");
    if (folder === "archived") list = list.filter((m) => m.status === "archived");

    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((m) =>
      [m.name, m.email, m.subject, m.destination, m.body, m.source]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [messages, folder, query]);

  const selected = useMemo(
    () => messages.find((m) => m.id === selectedId) || null,
    [messages, selectedId],
  );

  useEffect(() => {
    if (!selected) {
      setSubject("");
      setBody("");
      return;
    }
    const draft = defaultReply(selected);
    setSubject(draft.subject);
    setBody(draft.body);
    setMoreOpen(false);
  }, [selected?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  function selectNextAfter(id: string) {
    const idx = filtered.findIndex((m) => m.id === id);
    const next =
      filtered[idx + 1] || filtered[idx - 1] || filtered.find((m) => m.id !== id);
    setSelectedId(next?.id || null);
    if (!next) setMobileOpen(false);
  }

  async function openMessage(item: InboxItem, fromMobile = false) {
    setSelectedId(item.id);
    if (fromMobile) setMobileOpen(true);
    if (item.status !== "new") return;

    const res = await adminFetch<InboxItem>(`/api/admin/mailbox/${item.id}`);
    if (!res.ok) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === item.id ? { ...m, status: res.data.status || "read" } : m,
      ),
    );
    setCounts((c) => ({ ...c, unread: Math.max(0, c.unread - 1) }));
  }

  async function patchMessage(
    id: string,
    payload: { status?: string; starred?: boolean },
  ) {
    const res = await adminFetch<{ message: InboxItem }>(
      `/api/admin/mailbox/${id}`,
      { method: "PATCH", body: JSON.stringify(payload) },
    );
    if (!res.ok) {
      setToast(res.error);
      return null;
    }
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, ...res.data.message, booking: m.booking } : m,
      ),
    );
    return res.data.message;
  }

  async function toggleStar(id: string, current: boolean) {
    const next = !current;
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, starred: next } : m)),
    );
    setCounts((c) => ({
      ...c,
      starred: Math.max(0, c.starred + (next ? 1 : -1)),
    }));
    const saved = await patchMessage(id, { starred: next });
    if (!saved) {
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, starred: current } : m)),
      );
      setCounts((c) => ({
        ...c,
        starred: Math.max(0, c.starred + (current ? 1 : -1)),
      }));
    }
  }

  async function setStatus(id: string, status: string, label: string) {
    const saved = await patchMessage(id, { status });
    if (!saved) return;
    setToast(label);
    setMoreOpen(false);
    if (status === "archived" && folder !== "archived") {
      selectNextAfter(id);
    }
    if (status === "new") {
      setCounts((c) => ({ ...c, unread: c.unread + 1 }));
    }
    void load();
  }

  async function sendReply(event: FormEvent) {
    event.preventDefault();
    if (!selected) return;
    setSaving(true);
    const res = await adminFetch<{ mailto: string; message: InboxItem }>(
      `/api/admin/mailbox/${selected.id}`,
      {
        method: "PATCH",
        body: JSON.stringify({ subject, body }),
      },
    );
    setSaving(false);
    if (!res.ok) {
      setToast(res.error);
      return;
    }
    setMessages((prev) =>
      prev.map((m) =>
        m.id === selected.id ? { ...m, ...res.data.message, booking: m.booking } : m,
      ),
    );
    setToast("Reply saved — opening your email app");
    openMailto(res.data.mailto);
    void load();
  }

  async function removeMessage(id: string) {
    if (!window.confirm("Delete this message permanently?")) return;
    const res = await adminFetch(`/api/admin/mailbox/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setToast(res.error);
      return;
    }
    selectNextAfter(id);
    setMessages((prev) => prev.filter((m) => m.id !== id));
    setToast("Message deleted");
    void load();
  }

  async function copyEmail(email: string) {
    try {
      await navigator.clipboard.writeText(email);
      setToast("Email copied");
    } catch {
      setToast("Could not copy email");
    }
    setMoreOpen(false);
  }

  const folders: {
    id: FolderId;
    label: string;
    icon: typeof Inbox;
    count: number;
  }[] = [
    { id: "inbox", label: "Inbox", icon: Inbox, count: counts.total },
    { id: "unread", label: "Unread", icon: Mail, count: counts.unread },
    { id: "starred", label: "Starred", icon: Star, count: counts.starred },
    { id: "replied", label: "Sent replies", icon: Send, count: counts.replied },
    { id: "booking", label: "Bookings", icon: CalendarCheck2, count: counts.bookings },
    { id: "contact", label: "Contact", icon: MailOpen, count: counts.contacts },
    { id: "archived", label: "Archive", icon: Archive, count: counts.archived },
  ];

  const tags: { id: FolderId; label: string; color: string }[] = [
    { id: "contact", label: "Contact", color: "#1f4d38" },
    { id: "booking", label: "Booking", color: "#d4b483" },
    { id: "replied", label: "Replied", color: "#52b788" },
    { id: "archived", label: "Archived", color: "#0b1a12" },
  ];

  return (
    <div className="-mx-4 -my-5 h-[calc(100dvh-4.5rem)] sm:-mx-6 sm:-my-6 lg:-mx-8 lg:-my-7 lg:h-[calc(100dvh-4.75rem)]">
      <div className="flex h-full overflow-hidden rounded-none border border-[var(--admin-border)] bg-[var(--admin-panel)] shadow-sm lg:rounded-2xl lg:border">
        {/* Left folders */}
        <aside className="hidden w-[220px] shrink-0 flex-col border-r border-[var(--admin-border)] bg-[var(--admin-card)] p-4 xl:flex">
          <div className="mb-6 flex items-center gap-3 px-1">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0b1a12] text-sm font-bold uppercase text-[#d4b483]">
              PQ
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--admin-ink)]">Mailbox</p>
              <p className="text-[11px] text-[var(--admin-faint)]">
                {counts.unread} unread · {counts.total} active
              </p>
            </div>
          </div>

          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--admin-faint)]">
            Folders
          </p>
          <nav className="space-y-1">
            {folders.map((f) => {
              const Icon = f.icon;
              const active = folder === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFolder(f.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                    active
                      ? "bg-[#0b1a12] font-semibold text-[#d4b483]"
                      : "text-[var(--admin-muted)] hover:bg-[var(--admin-soft)]"
                  }`}
                >
                  <Icon size={16} />
                  <span className="flex-1 text-left">{f.label}</span>
                  {f.count > 0 ? (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        active
                          ? "bg-[#d4b483] text-[var(--admin-ink)]"
                          : "bg-[var(--admin-panel)] text-[var(--admin-muted)]"
                      }`}
                    >
                      {f.count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="mt-8 px-1">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--admin-faint)]">
              Tags
            </p>
            <ul className="space-y-1">
              {tags.map((tag) => (
                <li key={tag.id}>
                  <button
                    type="button"
                    onClick={() => setFolder(tag.id)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition ${
                      folder === tag.id
                        ? "bg-[var(--admin-soft)] font-semibold text-[var(--admin-ink)]"
                        : "text-[var(--admin-muted)] hover:bg-[var(--admin-soft)]"
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ background: tag.color, opacity: tag.id === "archived" ? 0.35 : 1 }}
                    />
                    {tag.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Middle list */}
        <section className="flex w-full min-w-0 flex-col border-r border-[var(--admin-border)] bg-[var(--admin-panel)] md:w-[360px] lg:w-[400px]">
          <div className="border-b border-[var(--admin-border)] bg-[var(--admin-card)]/70 p-3 backdrop-blur">
            <div className="mb-3 flex gap-1 overflow-x-auto pb-1 xl:hidden">
              {folders.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFolder(f.id)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
                    folder === f.id
                      ? "bg-[#0b1a12] text-[#d4b483]"
                      : "bg-[var(--admin-card)] text-[var(--admin-muted)]"
                  }`}
                >
                  {f.label}
                  {f.count ? ` · ${f.count}` : ""}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--admin-faint)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search mail"
                className="w-full rounded-2xl border-0 bg-[var(--admin-panel)] py-3 pl-10 pr-11 text-sm text-[var(--admin-ink)] outline-none placeholder:text-[var(--admin-faint)] focus:ring-2 focus:ring-[#d4b483]/40"
              />
              <button
                type="button"
                onClick={() => setFilterOpen((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--admin-faint)] hover:bg-[var(--admin-card)] hover:text-[var(--admin-ink)]"
                aria-label="Quick filters"
              >
                <Filter size={14} />
              </button>
              {filterOpen ? (
                <div className="absolute right-0 top-[calc(100%+6px)] z-20 w-44 overflow-hidden rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] shadow-xl">
                  {folders.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setFolder(f.id);
                        setFilterOpen(false);
                      }}
                      className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-[var(--admin-soft)]"
                    >
                      {f.label}
                      <span className="text-xs text-[var(--admin-faint)]">{f.count}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-[88px] animate-pulse rounded-2xl bg-[var(--admin-card)]/70"
                  />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-2xl bg-[var(--admin-card)] px-5 py-12 text-center shadow-sm">
                <Inbox className="mx-auto h-8 w-8 text-[var(--admin-faint)]" />
                <p className="mt-3 text-sm font-medium text-[var(--admin-muted)]">No messages here</p>
                <p className="mt-1 text-xs text-[var(--admin-faint)]0">
                  Contact forms and booking alerts appear in this folder.
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {filtered.map((item) => {
                  const active = selectedId === item.id;
                  const isNew = item.status === "new";
                  return (
                    <li key={item.id}>
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => openMessage(item, true)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            openMessage(item, true);
                          }
                        }}
                        className={`w-full cursor-pointer rounded-2xl px-4 py-3.5 text-left transition ${
                          active
                            ? "bg-[var(--admin-card)] shadow-[0_8px_24px_rgba(11,26,18,0.08)]"
                            : "bg-transparent hover:bg-[var(--admin-card)]/70"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              item.source === "booking"
                                ? "bg-[#0b1a12] text-[#d4b483]"
                                : "bg-[#d4b483]/30 text-[#5c4a28]"
                            }`}
                          >
                            {initials(item.name)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p
                                className={`min-w-0 flex-1 truncate text-sm ${
                                  isNew || active
                                    ? "font-bold text-[var(--admin-ink)]"
                                    : "font-semibold text-[var(--admin-ink)]"
                                }`}
                              >
                                {item.name}
                              </p>
                              {isNew ? (
                                <span className="rounded-md bg-[#0b1a12] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#d4b483]">
                                  New
                                </span>
                              ) : null}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  void toggleStar(item.id, item.starred);
                                }}
                                className="text-[var(--admin-faint)] hover:text-[#d4b483]"
                                aria-label={item.starred ? "Unstar" : "Star"}
                              >
                                <Star
                                  size={14}
                                  className={
                                    item.starred
                                      ? "fill-[#d4b483] text-[#d4b483]"
                                      : ""
                                  }
                                />
                              </button>
                            </div>
                            <p className="mt-0.5 text-[11px] text-[var(--admin-faint)]0">
                              {relativeTime(item.createdAt)}
                            </p>
                            <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[var(--admin-muted)]">
                              <span className="font-medium text-[var(--admin-ink)]">
                                {item.subject}
                              </span>
                              {" — "}
                              {previewText(item.body)}
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {item.source === "booking" ? (
                                <span className="rounded-full bg-[var(--admin-soft)] px-2.5 py-1 text-[10px] font-semibold text-[var(--admin-ink-strong)]">
                                  Booking
                                </span>
                              ) : (
                                <span className="rounded-full bg-[#1f4d38]/10 px-2.5 py-1 text-[10px] font-semibold text-[#1f4d38]">
                                  Contact
                                </span>
                              )}
                              {item.destination ? (
                                <span className="rounded-full bg-[#d4b483]/25 px-2.5 py-1 text-[10px] font-semibold text-[#5c4a28]">
                                  {item.destination}
                                </span>
                              ) : null}
                              {item.status === "replied" ? (
                                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-semibold text-emerald-800">
                                  Replied
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Right reading pane */}
        <section className="hidden min-w-0 flex-1 flex-col bg-[var(--admin-card)] md:flex">
          {!selected ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--admin-panel)]">
                <Inbox className="h-7 w-7 text-[var(--admin-faint)]" />
              </div>
              <p className="mt-4 text-sm font-semibold text-[var(--admin-ink)]">
                Select a message
              </p>
              <p className="mt-1 max-w-xs text-xs text-[var(--admin-faint)]">
                Open an inbox item to read the guest message and reply by email.
              </p>
            </div>
          ) : (
            <>
              <header className="flex items-start justify-between gap-4 border-b border-[var(--admin-border)] px-6 py-5">
                <div className="flex min-w-0 items-start gap-3">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      selected.source === "booking"
                        ? "bg-[#0b1a12] text-[#d4b483]"
                        : "bg-[#d4b483]/30 text-[#5c4a28]"
                    }`}
                  >
                    {initials(selected.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate font-[family-name:var(--font-display)] text-xl font-bold text-[var(--admin-ink)]">
                        {selected.name}
                      </h2>
                      <button
                        type="button"
                        onClick={() => void toggleStar(selected.id, selected.starred)}
                        aria-label={selected.starred ? "Unstar" : "Star"}
                      >
                        <Star
                          size={16}
                          className={
                            selected.starred
                              ? "fill-[#d4b483] text-[#d4b483]"
                              : "text-[var(--admin-faint)]"
                          }
                        />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyEmail(selected.email)}
                      className="mt-0.5 truncate text-sm text-[var(--admin-faint)] hover:text-[var(--admin-ink)]"
                    >
                      {selected.email}
                    </button>
                  </div>
                </div>
                <div className="relative flex shrink-0 items-center gap-1" ref={moreRef}>
                  {selected.status === "archived" ? (
                    <IconBtn
                      label="Restore"
                      onClick={() =>
                        void setStatus(selected.id, "read", "Message restored")
                      }
                    >
                      <RotateCcw size={16} />
                    </IconBtn>
                  ) : (
                    <IconBtn
                      label="Archive"
                      onClick={() =>
                        void setStatus(selected.id, "archived", "Message archived")
                      }
                    >
                      <Archive size={16} />
                    </IconBtn>
                  )}
                  <IconBtn
                    label="Forward via email"
                    onClick={() =>
                      openMailto(
                        `mailto:?subject=${encodeURIComponent(selected.subject)}&body=${encodeURIComponent(`From: ${selected.name} <${selected.email}>\n\n${selected.body}`)}`,
                      )
                    }
                  >
                    <Forward size={16} />
                  </IconBtn>
                  <IconBtn
                    label="Delete"
                    onClick={() => void removeMessage(selected.id)}
                  >
                    <Trash2 size={16} />
                  </IconBtn>
                  <IconBtn label="More" onClick={() => setMoreOpen((v) => !v)}>
                    <MoreHorizontal size={16} />
                  </IconBtn>
                  {moreOpen ? (
                    <div className="absolute right-0 top-full z-30 mt-1 w-52 overflow-hidden rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] py-1 shadow-xl">
                      <MoreItem
                        icon={<MailWarning size={14} />}
                        label="Mark as unread"
                        onClick={() =>
                          void setStatus(selected.id, "new", "Marked as unread")
                        }
                      />
                      <MoreItem
                        icon={<Copy size={14} />}
                        label="Copy email"
                        onClick={() => void copyEmail(selected.email)}
                      />
                      <MoreItem
                        icon={<Mail size={14} />}
                        label="Open in email app"
                        onClick={() => {
                          openMailto(`mailto:${selected.email}`);
                          setMoreOpen(false);
                        }}
                      />
                      {selected.bookingId ? (
                        <Link
                          href="/admin/bookings"
                          className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--admin-ink)] hover:bg-[var(--admin-soft)]"
                          onClick={() => setMoreOpen(false)}
                        >
                          <CalendarCheck2 size={14} /> View in Bookings
                        </Link>
                      ) : null}
                      {selected.status === "archived" ? (
                        <MoreItem
                          icon={<RotateCcw size={14} />}
                          label="Restore to inbox"
                          onClick={() =>
                            void setStatus(selected.id, "read", "Message restored")
                          }
                        />
                      ) : (
                        <MoreItem
                          icon={<Archive size={14} />}
                          label="Move to archive"
                          onClick={() =>
                            void setStatus(selected.id, "archived", "Message archived")
                          }
                        />
                      )}
                    </div>
                  ) : null}
                </div>
              </header>

              <div className="flex-1 overflow-y-auto px-6 py-6">
                <div className="mb-6 text-center">
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--admin-ink)]">
                    {selected.subject || "Message"}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--admin-faint)]">
                    {new Date(selected.createdAt).toLocaleString()} · {selected.status}
                  </p>
                </div>

                <div className="mx-auto max-w-2xl space-y-4">
                  <article className="rounded-[1.25rem] border border-[var(--admin-border)] bg-[var(--admin-bubble)] px-5 py-4 shadow-[var(--admin-shadow)]">
                    <MessageBody body={selected.body} />
                    {selected.booking ? (
                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--admin-border)] bg-[var(--admin-chip)] px-3 py-2 text-xs font-bold text-[var(--admin-ink-strong)] shadow-sm">
                          <CalendarCheck2 size={13} className="text-[#d4b483]" />
                          {selected.booking.tourName}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--admin-border)] bg-[var(--admin-chip)] px-3 py-2 text-xs font-bold text-[var(--admin-ink-strong)] shadow-sm">
                          <Users size={13} className="text-[var(--admin-gold)]" />
                          {selected.booking.guests} guests
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--admin-border)] bg-[var(--admin-chip)] px-3 py-2 text-xs font-bold text-[var(--admin-ink-strong)] shadow-sm">
                          {selected.booking.startDate.slice(0, 10)}
                        </span>
                        {selected.booking.estimateUsd > 0 ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--admin-border)] bg-[var(--admin-chip)] px-3 py-2 text-xs font-bold text-[var(--admin-ink-strong)] shadow-sm">
                            ${selected.booking.estimateUsd}
                          </span>
                        ) : null}
                        <Link
                          href="/admin/bookings"
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1a12] px-3 py-2 text-xs font-semibold text-[#d4b483] shadow-sm"
                        >
                          Open booking
                        </Link>
                      </div>
                    ) : null}
                  </article>

                  {selected.replyBody ? (
                    <article className="rounded-[1.25rem] border border-[color-mix(in_oklab,var(--admin-gold)_45%,transparent)] bg-[var(--admin-bubble-alt)] px-5 py-4">
                      <div className="mb-2 flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0b1a12] text-[10px] font-bold text-[#d4b483]">
                          PQ
                        </div>
                        <p className="text-xs font-semibold text-[var(--admin-muted)]">
                          Your reply
                          {selected.repliedAt
                            ? ` · ${new Date(selected.repliedAt).toLocaleString()}`
                            : ""}
                        </p>
                      </div>
                      {selected.replySubject ? (
                        <p className="mb-2 text-xs font-medium text-[var(--admin-faint)]">
                          {selected.replySubject}
                        </p>
                      ) : null}
                      <p className="whitespace-pre-wrap text-[15px] font-medium leading-relaxed text-[var(--admin-ink-strong)]">
                        {selected.replyBody}
                      </p>
                    </article>
                  ) : null}
                </div>
              </div>

              <form
                onSubmit={sendReply}
                className="border-t border-[var(--admin-border)] bg-[var(--admin-panel)] px-5 py-4"
              >
                <div className="mx-auto max-w-2xl rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-3 shadow-sm">
                  <div className="mb-2 flex items-center gap-2 border-b border-[var(--admin-border)] pb-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--admin-faint)]">
                      Subject
                    </span>
                    <input
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="min-w-0 flex-1 border-0 bg-transparent text-sm font-medium text-[var(--admin-ink)] outline-none"
                    />
                  </div>
                  <textarea
                    required
                    rows={4}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Write your reply…"
                    className="w-full resize-none border-0 bg-transparent text-sm leading-relaxed text-[var(--admin-ink)] outline-none placeholder:text-[var(--admin-faint)]"
                  />
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[11px] text-[var(--admin-faint)]">
                      Saves here, then opens email to {selected.email}
                    </p>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-full bg-[#0b1a12] px-5 py-2.5 text-sm font-semibold text-[#d4b483] transition hover:bg-[#14261c] disabled:opacity-60"
                    >
                      {saving ? "Sending…" : "Send"}
                      <Send size={14} />
                    </button>
                  </div>
                </div>
              </form>
            </>
          )}
        </section>
      </div>

      {/* Mobile detail sheet — only after user taps */}
      {selected && mobileOpen ? (
        <div className="fixed inset-0 z-[70] flex flex-col bg-[var(--admin-card)] md:hidden">
          <header className="flex items-center gap-3 border-b border-[var(--admin-border)] px-4 py-3">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-full border border-[#14261c]/1 p-2"
              aria-label="Back"
            >
              <X size={16} />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{selected.name}</p>
              <p className="truncate text-xs text-[var(--admin-faint)]">{selected.email}</p>
            </div>
            <button
              type="button"
              onClick={() => void toggleStar(selected.id, selected.starred)}
              className="rounded-full p-2"
              aria-label="Star"
            >
              <Star
                size={16}
                className={
                  selected.starred ? "fill-[#d4b483] text-[#d4b483]" : "text-[var(--admin-faint)]"
                }
              />
            </button>
            <button
              type="button"
              onClick={() => void removeMessage(selected.id)}
              className="rounded-full p-2 text-[var(--admin-faint)]"
              aria-label="Delete"
            >
              <Trash2 size={16} />
            </button>
          </header>
          <div className="flex-1 overflow-y-auto px-4 py-5">
            <h3 className="text-center font-semibold">{selected.subject}</h3>
            <p className="mt-1 text-center text-xs text-[var(--admin-faint)]">
              {new Date(selected.createdAt).toLocaleString()}
            </p>
            <div className="mt-4 rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-bubble)] px-4 py-3">
              <MessageBody body={selected.body} />
            </div>
            {selected.replyBody ? (
              <p className="mt-3 whitespace-pre-wrap rounded-2xl border border-[color-mix(in_oklab,var(--admin-gold)_45%,transparent)] bg-[var(--admin-bubble-alt)] px-4 py-3 text-[15px] font-medium leading-relaxed text-[var(--admin-ink-strong)]">
                {selected.replyBody}
              </p>
            ) : null}
          </div>
          <form onSubmit={sendReply} className="border-t border-[var(--admin-border)] p-4">
            <input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mb-2 w-full rounded-xl border border-[var(--admin-border)] px-3 py-2 text-sm outline-none"
              placeholder="Subject"
            />
            <textarea
              required
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="mb-3 w-full rounded-xl border border-[var(--admin-border)] px-3 py-2 text-sm outline-none"
              placeholder="Write your reply…"
            />
            <div className="mb-3 flex gap-2">
              <button
                type="button"
                onClick={() =>
                  void setStatus(selected.id, "archived", "Message archived")
                }
                className="flex-1 rounded-full border border-[#14261c]/1 py-2.5 text-xs font-semibold"
              >
                Archive
              </button>
              <button
                type="button"
                onClick={() => void setStatus(selected.id, "new", "Marked unread")}
                className="flex-1 rounded-full border border-[#14261c]/1 py-2.5 text-xs font-semibold"
              >
                Mark unread
              </button>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0b1a12] px-5 py-3 text-sm font-semibold text-[#d4b483]"
            >
              {saving ? "Sending…" : "Send reply"}
              <Send size={14} />
            </button>
          </form>
        </div>
      ) : null}

      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  );
}

function IconBtn({
  children,
  label,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="rounded-xl p-2 text-[var(--admin-faint)] transition hover:bg-[var(--admin-soft)] hover:text-[var(--admin-ink)]"
    >
      {children}
    </button>
  );
}

function MoreItem({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-[var(--admin-ink)] hover:bg-[var(--admin-soft)]"
    >
      {icon}
      {label}
    </button>
  );
}
