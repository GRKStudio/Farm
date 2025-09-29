// app/layout.tsx
import type { Metadata } from "next";
import "@fontsource/suse-mono"; // <-- подключение

import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import SiteLogo from "@/components/SiteLogo";

export const metadata: Metadata = {
  title: "Farm Dashboard",
  description: "Smart Farm on Next.js",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="antialiased">
        <SiteLogo />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
