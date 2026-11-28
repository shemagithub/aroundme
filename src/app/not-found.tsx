import Link from "next/link";
import Logo from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-ink px-5 text-center text-white">
      <Logo size="md" className="justify-center" />
      <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm text-white/60">
        That link doesn’t exist. Head back home or browse tours to keep planning.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#0b1a12]"
        >
          Home
        </Link>
        <Link
          href="/book"
          className="rounded-2xl border border-white/25 px-5 py-3 text-sm font-semibold"
        >
          Book a trip
        </Link>
      </div>
    </main>
  );
}
