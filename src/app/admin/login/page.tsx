"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { AdminButton, Field, fieldClass } from "@/components/admin/ui";
import { useAdminTheme } from "@/components/admin/AdminThemeProvider";
import { useBrandAssets } from "@/components/BrandAssetsProvider";

export default function AdminLoginPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useAdminTheme();
  const { logoOnDark, logoOnLight } = useBrandAssets();
  const [email, setEmail] = useState("admin@penielque.travel");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/admin/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated) router.replace("/admin");
      })
      .catch(() => undefined);
  }, [router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Could not reach the server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-dvh">
      <aside className="relative hidden w-[42%] overflow-hidden bg-[#0b1a12] lg:block">
        <Image
          src="/images/rwanda/hero.jpg"
          alt=""
          fill
          className="object-cover opacity-45"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1a12] via-[#0b1a12]/55 to-transparent" />
        <div className="relative z-10 flex h-full flex-col justify-between p-10 text-white">
          <div className="flex items-center gap-3">
            <Image
              src={logoOnDark}
              alt=""
              width={464}
              height={603}
              className="w-10"
              style={{ height: "auto" }}
              unoptimized={logoOnDark.startsWith("/images/uploads/")}
            />
            <p className="font-[family-name:var(--font-logo)] text-2xl text-[#f3efe6]">
              Peniel-Que
            </p>
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.18em] text-[#d4b483]">Admin access</p>
            <h1 className="mt-3 max-w-sm font-[family-name:var(--font-display)] text-4xl font-bold leading-tight">
              Control tours, news, and images with clarity.
            </h1>
          </div>
        </div>
      </aside>

      <div className="relative flex flex-1 items-center justify-center bg-[var(--admin-bg)] px-5 py-10">
        <button
          type="button"
          onClick={toggleTheme}
          className="absolute right-5 top-5 rounded-full border border-[var(--admin-border)] bg-[var(--admin-card)] p-2.5 text-[var(--admin-muted)]"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <div className="w-full max-w-md rounded-3xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-8 shadow-sm">
          <div className="mb-8 text-center lg:text-left">
            <div className="mb-4 flex justify-center lg:hidden">
              <Image
                src={logoOnLight}
                alt=""
                width={464}
                height={603}
                className="w-12"
                style={{ height: "auto" }}
                unoptimized={logoOnLight.startsWith("/images/uploads/")}
              />
            </div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--admin-ink)]">
              Sign in
            </h2>
            <p className="mt-1 text-sm text-[var(--admin-muted)]">Peniel-Que Travels control panel</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <Field label="Email">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={fieldClass}
                required
              />
            </Field>
            <Field label="Password">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={fieldClass}
                required
              />
            </Field>
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <AdminButton type="submit" variant="dark" loading={loading} className="w-full">
              Sign in
            </AdminButton>
          </form>

          <p className="mt-6 text-center text-xs text-[var(--admin-faint)]0">
            <Link href="/" className="underline-offset-2 hover:text-[var(--admin-ink)] hover:underline">
              ← Back to site
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
