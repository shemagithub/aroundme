type BrandMarkProps = {
  size?: number;
  /** dark = cream mark for overlays; light = forest on cream */
  tone?: "dark" | "light";
  className?: string;
};

/**
 * Hand-crafted Peniel-Que seal (letterpress / travel-stamp feel).
 * Africa = home · rising path = elevated travel · crown + heart = grace
 */
export default function BrandMark({
  size = 48,
  tone = "dark",
  className = "",
}: BrandMarkProps) {
  const ink = tone === "dark" ? "#f3efe6" : "#14261c";
  const brass = tone === "dark" ? "#d4b483" : "#9a7b45";
  const plate = tone === "dark" ? "rgba(243,239,230,0.1)" : "#f7f4ef";
  const ring = tone === "dark" ? "rgba(212,180,131,0.5)" : "rgba(20,38,28,0.2)";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      {/* Letterpress plate */}
      <rect x="2" y="2" width="92" height="92" rx="10" fill={plate} />
      <rect
        x="5.5"
        y="5.5"
        width="85"
        height="85"
        rx="8"
        stroke={ring}
        strokeWidth="1.2"
        fill="none"
      />
      <rect
        x="9.5"
        y="9.5"
        width="77"
        height="77"
        rx="6"
        stroke={ring}
        strokeWidth="0.55"
        strokeDasharray="1.5 2.1"
        fill="none"
        opacity="0.75"
      />

      {/* Crown breaks the top frame */}
      <path
        d="M34.5 19 L38.5 11 L44.8 17.2 L48 9 L51.2 17.2 L57.5 11 L61.5 19"
        stroke={brass}
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M34 19 H62" stroke={brass} strokeWidth="1.65" strokeLinecap="round" />
      <path d="M35.5 21.6 H60.5" stroke={brass} strokeWidth="1.1" strokeLinecap="round" />
      <path
        d="M48 12.4c-.65-.7-1.7-.7-2.35 0-.65.7-.65 1.8 0 2.5L48 17.1l2.35-2.2c.65-.7.65-1.8 0-2.5-.65-.7-1.7-.7-2.35 0z"
        fill={brass}
      />

      {/* Africa silhouette */}
      <path
        d="M48.5 26
           C42.8 26.2 38.2 29.4 36.6 34.8
           C34.8 40.8 31.2 45.4 25.8 48.6
           C20.5 51.8 16.6 56.4 16.4 62.4
           C16.2 68.6 20.2 73.4 24.4 77.2
           C27.8 80.2 29.4 84.6 33.6 86.8
           C38.2 89.2 44.4 88.8 48.6 85.8
           C52.2 83.2 53.6 78.6 56 74.6
           C58.8 70 62.8 66.2 64.8 61.2
           C67 55.8 66.2 50.2 63.6 45.4
           C61.4 41.2 60.4 36.4 61.2 32
           C62 28.2 56.4 25.8 48.5 26Z"
        fill={ink}
      />
      {/* Horn */}
      <path
        d="M61 33.5 C65 34.4 69.2 37.6 70.4 41.8 C71.2 44.6 69.8 46.8 67.4 47.2 C65.4 47.5 63.6 46 62.6 43.8 C61.4 40.8 60.6 36.8 61 33.5Z"
        fill={ink}
      />
      {/* Madagascar */}
      <path
        d="M71.8 66.8 C73.4 66.5 75.2 67.8 75.6 70 C76.2 72.8 74.8 75.6 72.8 77 C71.2 78.2 69.4 77.6 68.8 75.4 C68.2 72.6 69.6 69.4 71.8 66.8Z"
        fill={ink}
      />

      {/* Rising path */}
      <path
        d="M28.5 78 C37 69 42.5 58 46.5 47.5 C50 39 57 32.8 67.5 30.8"
        stroke={brass}
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Ground line */}
      <path d="M25.5 83.5 H68.5" stroke={brass} strokeWidth="1.65" strokeLinecap="round" />
      <circle cx="25.5" cy="83.5" r="1.15" fill={brass} />
      <circle cx="68.5" cy="83.5" r="1.15" fill={brass} />
    </svg>
  );
}
