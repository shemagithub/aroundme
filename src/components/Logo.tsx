import Link from "next/link";

type LogoProps = {
  /** Pass `null` for a non-clickable mark */
  href?: string | null;
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
};

const sizes = {
  sm: { mark: 30, text: "text-[15px]", gap: "gap-2" },
  md: { mark: 38, text: "text-lg md:text-xl", gap: "gap-2.5" },
  lg: { mark: 46, text: "text-2xl", gap: "gap-3" },
} as const;

function LogoMark({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      className="shrink-0 transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-105"
    >
      {/* Solid casual badge */}
      <circle cx="24" cy="24" r="23" fill="#1a3d2e" />
      <circle cx="24" cy="24" r="23" stroke="rgba(255,255,255,0.35)" strokeWidth="1.25" />
      {/* Soft inner wash */}
      <circle cx="24" cy="24" r="18.5" fill="#2d6a4f" opacity="0.55" />
      {/* Orbit = “Around” */}
      <ellipse
        cx="24"
        cy="24"
        rx="13.5"
        ry="8.5"
        stroke="#e8f0e9"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="4 3.5"
        transform="rotate(-20 24 24)"
        opacity="0.9"
      />
      {/* Location pin */}
      <path
        d="M24 12.8c-3.55 0-6.4 2.82-6.4 6.3 0 4.85 6.4 12.1 6.4 12.1s6.4-7.25 6.4-12.1c0-3.48-2.85-6.3-6.4-6.3z"
        fill="#52b788"
      />
      <path
        d="M24 12.8c-3.55 0-6.4 2.82-6.4 6.3 0 4.85 6.4 12.1 6.4 12.1s6.4-7.25 6.4-12.1c0-3.48-2.85-6.3-6.4-6.3z"
        stroke="#e8f0e9"
        strokeWidth="1"
        opacity="0.35"
      />
      <circle cx="24" cy="19" r="2.6" fill="white" />
      {/* Path crumbs */}
      <circle cx="35" cy="29" r="1.55" fill="white" />
      <circle cx="12.8" cy="30.2" r="1.2" fill="rgba(255,255,255,0.7)" />
    </svg>
  );
}

export default function Logo({
  href = "/",
  size = "md",
  showWordmark = true,
  className = "",
}: LogoProps) {
  const s = sizes[size];

  const content = (
    <span className={`group inline-flex items-center ${s.gap} ${className}`}>
      <LogoMark size={s.mark} />
      {showWordmark && (
        <span
          className={`select-none font-[family-name:var(--font-display)] font-semibold tracking-tight text-white ${s.text}`}
        >
          Around
          <span className="font-extrabold text-[#52b788]">Me</span>
        </span>
      )}
    </span>
  );

  if (href === null) {
    return (
      <span className="inline-flex shrink-0" aria-label="AroundMe">
        {content}
      </span>
    );
  }

  return (
    <Link
      href={href}
      aria-label="AroundMe home"
      className="inline-flex shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white/50"
    >
      {content}
    </Link>
  );
}
