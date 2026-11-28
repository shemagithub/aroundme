"use client";

import { FormEvent, useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { motion } from "framer-motion";
import PageShell from "@/components/PageShell";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [destination, setDestination] = useState("Rwanda");
  const [message, setMessage] = useState("");

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(true);
    setName("");
    setEmail("");
    setDestination("Rwanda");
    setMessage("");
  };

  return (
    <PageShell
      title="Contact"
      subtitle="Tell us where you want to go in East Africa. We’ll help shape a clear itinerary across Rwanda, Uganda, and Tanzania."
    >
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <motion.aside
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
              Talk to AroundMe
            </h2>
            <ul className="mt-5 space-y-4 text-sm text-white/75">
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-glow" />
                <span>hello@aroundme.travel</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-glow" />
                <span>+250 788 000 000</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-glow" />
                <span>Kigali · Kampala · Arusha desks</span>
              </li>
            </ul>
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
              <option>Rwanda</option>
              <option>Uganda</option>
              <option>Tanzania</option>
              <option>Multi-country</option>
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
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#0b1a12] transition hover:bg-white/90"
          >
            Send message
            <Send className="h-4 w-4" />
          </button>
        </motion.form>
      </div>
    </PageShell>
  );
}
