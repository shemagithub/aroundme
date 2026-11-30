"use client";

import Image from "next/image";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { adminFetch } from "@/lib/admin-client";
import SocialLinks from "@/components/SocialLinks";
import ImageField from "@/components/admin/ImageField";
import {
  AdminButton,
  Card,
  Field,
  PageHeader,
  SkeletonRows,
  Toast,
  fieldClass,
} from "@/components/admin/ui";
import {
  SOCIAL_FIELDS,
  defaultSocialSettings,
  getSocialLinks,
  normalizeSocialUrl,
} from "@/lib/social";
import {
  DEFAULT_LOGO_ON_DARK,
  DEFAULT_LOGO_ON_LIGHT,
  defaultBrandAssetSettings,
} from "@/lib/brand-assets";

const siteKeys = [
  { key: "siteName", label: "Site name" },
  { key: "tagline", label: "Tagline" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "desks", label: "Desks / locations" },
  { key: "description", label: "Description", textarea: true },
] as const;

export default function AdminSettingsPage() {
  const [form, setForm] = useState<Record<string, string>>({
    ...defaultSocialSettings,
    ...defaultBrandAssetSettings,
  });
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await adminFetch<Record<string, string>>("/api/admin/settings");
    if (res.ok) {
      setForm({
        ...defaultSocialSettings,
        ...defaultBrandAssetSettings,
        ...res.data,
      });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const previewLinks = useMemo(() => getSocialLinks(form), [form]);
  const logoOnDark = form.logoOnDark || DEFAULT_LOGO_ON_DARK;
  const logoOnLight = form.logoOnLight || DEFAULT_LOGO_ON_LIGHT;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload: Record<string, string> = { ...form };
    for (const field of SOCIAL_FIELDS) {
      payload[field.key] = normalizeSocialUrl(form[field.key] || "", field.key);
    }
    payload.logoOnDark = (payload.logoOnDark || "").trim() || DEFAULT_LOGO_ON_DARK;
    payload.logoOnLight =
      (payload.logoOnLight || "").trim() || DEFAULT_LOGO_ON_LIGHT;

    const res = await adminFetch("/api/admin/settings", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    setSaving(false);
    if (!res.ok) {
      setMessage(res.error);
      return;
    }
    setForm(payload);
    setMessage("Settings saved — logos and brand details updated on the site");
  }

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Brand logos, site details, and social links stored in MySQL."
      />

      {loading ? (
        <SkeletonRows count={8} />
      ) : (
        <form onSubmit={onSubmit} className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            <Card>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
                    Website logo
                  </h2>
                  <p className="mt-1 text-sm text-[var(--admin-muted)]">
                    Upload PNG, SVG, or WEBP. Dark version is used in the navbar and
                    footer; light version for light panels.
                  </p>
                </div>
                <AdminButton
                  type="button"
                  variant="soft"
                  className="!py-2 text-xs"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      logoOnDark: DEFAULT_LOGO_ON_DARK,
                      logoOnLight: DEFAULT_LOGO_ON_LIGHT,
                    }))
                  }
                >
                  <RotateCcw size={13} /> Reset defaults
                </AdminButton>
              </div>

              <div className="mt-5 grid gap-5 lg:grid-cols-2">
                <div className="space-y-3">
                  <ImageField
                    label="Logo on dark backgrounds"
                    value={logoOnDark}
                    category="brand"
                    onChange={(path) => setForm({ ...form, logoOnDark: path })}
                  />
                  <div className="rounded-2xl bg-[#0b1a12] p-5">
                    <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45">
                      Navbar / footer preview
                    </p>
                    <div className="flex items-center gap-3">
                      <Image
                        src={logoOnDark}
                        alt="Logo on dark"
                        width={464}
                        height={603}
                        className="w-12 object-contain"
                        style={{ height: "auto" }}
                        unoptimized={logoOnDark.startsWith("/images/uploads/")}
                      />
                      <div>
                        <p className="font-[family-name:var(--font-logo)] text-sm font-semibold uppercase tracking-[0.16em] text-white">
                          Peniel<span className="text-[#d4b483]">-Que</span>
                        </p>
                        <p className="mt-1 text-[9px] uppercase tracking-[0.28em] text-white/60">
                          Travels
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <ImageField
                    label="Logo on light backgrounds"
                    value={logoOnLight}
                    category="brand"
                    onChange={(path) => setForm({ ...form, logoOnLight: path })}
                  />
                  <div className="rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-soft)] p-5">
                    <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--admin-faint)]">
                      Light panel preview
                    </p>
                    <Image
                      src={logoOnLight}
                      alt="Logo on light"
                      width={464}
                      height={603}
                      className="w-14 object-contain"
                      style={{ height: "auto" }}
                      unoptimized={logoOnLight.startsWith("/images/uploads/")}
                    />
                  </div>
                </div>
              </div>
            </Card>

            <Card>
              <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
                Site details
              </h2>
              <p className="mt-1 text-sm text-[var(--admin-muted)]">
                Contact info shown in footer and contact page.
              </p>
              <div className="mt-5 space-y-4">
                {siteKeys.map((item) => (
                  <Field key={item.key} label={item.label}>
                    {"textarea" in item && item.textarea ? (
                      <textarea
                        className={`${fieldClass} min-h-[100px]`}
                        value={form[item.key] || ""}
                        onChange={(e) =>
                          setForm({ ...form, [item.key]: e.target.value })
                        }
                      />
                    ) : (
                      <input
                        className={fieldClass}
                        value={form[item.key] || ""}
                        onChange={(e) =>
                          setForm({ ...form, [item.key]: e.target.value })
                        }
                      />
                    )}
                  </Field>
                ))}
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
                Social media
              </h2>
              <p className="mt-1 text-sm text-[var(--admin-muted)]">
                Paste full profile URLs. Leave blank to hide a network. WhatsApp accepts a
                phone number or wa.me link.
              </p>

              <div className="mt-5 space-y-4">
                {SOCIAL_FIELDS.map((field) => (
                  <Field key={field.key} label={field.label}>
                    <input
                      className={fieldClass}
                      value={form[field.key] || ""}
                      onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                      placeholder={field.placeholder}
                      inputMode="url"
                    />
                    <p className="mt-1 text-[11px] text-[var(--admin-faint)]">{field.hint}</p>
                  </Field>
                ))}
              </div>
            </Card>

            <Card>
              <h3 className="text-sm font-semibold text-[var(--admin-ink)]">Live preview</h3>
              <p className="mt-1 text-xs text-[var(--admin-faint)]">
                These icons appear in the site footer and contact page.
              </p>
              <div className="mt-4">
                {previewLinks.length ? (
                  <SocialLinks links={previewLinks} variant="admin" />
                ) : (
                  <p className="text-sm text-[var(--admin-faint)]">
                    Add at least one social URL to show icons.
                  </p>
                )}
              </div>
              {previewLinks.length ? (
                <ul className="mt-4 space-y-1.5 text-xs text-[var(--admin-muted)]">
                  {previewLinks.map((link) => (
                    <li key={link.key} className="truncate">
                      <span className="font-semibold text-[var(--admin-ink)]">{link.label}:</span>{" "}
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline-offset-2 hover:underline"
                      >
                        {link.href}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </Card>

            <AdminButton type="submit" variant="dark" loading={saving} className="w-full sm:w-auto">
              Save all settings
            </AdminButton>
          </div>
        </form>
      )}

      <Toast message={message} onClose={() => setMessage(null)} />
    </div>
  );
}
