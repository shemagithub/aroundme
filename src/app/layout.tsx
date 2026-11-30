import type { Metadata } from "next";
import { brand } from "@/lib/brand";
import { BrandAssetsProvider } from "@/components/BrandAssetsProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${brand.name} — East Africa Tours`,
    template: `%s · ${brand.name}`,
  },
  description: brand.description,
  keywords: [...brand.keywords],
  applicationName: brand.name,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <BrandAssetsProvider>{children}</BrandAssetsProvider>
      </body>
    </html>
  );
}
