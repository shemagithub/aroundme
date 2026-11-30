"use client";

import { FormEvent, useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { motion } from "framer-motion";
import PageShell from "@/components/PageShell";
import SocialLinks from "@/components/SocialLinks";
import type { SocialLink } from "@/lib/social";

type ContactSettings = {
  siteName: string;
  shortName: string;
  email: string;
  phone: string;
  desks: string;
};

export default function ContactPageClient({
  settings,
  social,
  destinations = ["Rwanda", "Uganda", "Tanzania"],
}: {
  settings: ContactSettings;
  social: SocialLink[];
  destinations?: string[];
}) {
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [destination, setDestination] = useState(destinations[0] || "East Africa");
  const [message, setMessage] = useState("");

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, destination, message }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error((data as { error?: string }).error || "Could not send message");
      }
      setSent(true);
      setName("");
      setEmail("");
      setDestination(destinations[0] || "East Africa");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send message");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell
      title="Contact"
      subtitle={`Tell ${settings.shortName} where you want to go in East Africa. We’ll help shape a clear itinerary.`}
    >
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <motion.aside
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
              Talk to {settings.siteName}
            </h2>
            <ul className="mt-5 space-y-4 text-sm text-white/75">
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-glow" />
                <a href={`mailto:${settings.email}`} className="transition hover:text-white">
                  {settings.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-glow" />
                <span>{settings.phone}</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-glow" />
                <span>{settings.desks} desks</span>
              </li>
            </ul>

            {social.length > 0 ? (
              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-white/45">
                  Social
                </p>
                <SocialLinks links={social} variant="dark" />
              </div>
            ) : null}
          </div>

          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">
              Response time
            </p>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              We usually reply within one business day with route ideas, permit notes, and
              suggested travel windows.
            </p>
          </div>
        </motion.aside>

        <motion.form
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          onSubmit={onSubmit}
          className="rounded-[1.75rem] border border-white/10 bg-white/5 p-6 md:p-8"
        >
          {sent && (
            <div className="mb-5 rounded-2xl border border-glow/30 bg-glow/15 px-4 py-3 text-sm text-white">
              Message sent. We’ll get back to you soon.
            </div>
          )}

          {error ? (
            <div className="mb-5 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
              {error}
            </div>
          ) : null}

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-2 block text-white/60">Name</span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-2xl border border-white/15 bg-black/20 px-4 py-3 outline-none transition focus:border-white/40"
                placeholder="Your name"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-2 block text-white/60">Email</span>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-white/15 bg-black/20 px-4 py-3 outline-none transition focus:border-white/40"
                placeholder="you@email.com"
              />
            </label>
          </div>

          <label className="mt-4 block text-sm">
            <span className="mb-2 block text-white/60">Destination interest</span>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full rounded-2xl border border-white/15 bg-black/20 px-4 py-3 outline-none transition focus:border-white/40"
            >
              {destinations.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
              <option value="Multi-country">Multi-country</option>
            </select>
          </label>

          <label className="mt-4 block text-sm">
            <span className="mb-2 block text-white/60">Message</span>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full resize-y rounded-2xl border border-white/15 bg-black/20 px-4 py-3 outline-none transition focus:border-white/40"
              placeholder="Travel dates, group size, places you care about…"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="btn-pill btn-pill-primary mt-6 disabled:opacity-60"
          >
            {submitting ? "Sending…" : "Send message"}
            <Send className="h-4 w-4" />
          </button>
        </motion.form>
      </div>
    </PageShell>
  );
}
