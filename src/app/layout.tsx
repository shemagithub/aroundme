import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "AroundMe — East Africa Tours",
    template: "%s · AroundMe",
  },
  description:
    "Book guided journeys across Rwanda, Uganda, and Tanzania. Gorilla treks, safaris, and island escapes with transparent USD pricing.",
  keywords: [
    "Rwanda tours",
    "Uganda safari",
    "Tanzania Serengeti",
    "gorilla trekking",
    "East Africa travel",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
