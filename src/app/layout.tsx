// app/layout.tsx
import type { Metadata } from "next";
import "@fontsource/suse-mono"; // <-- подключение

import "./globals.css";

export const metadata: Metadata = {
  title: "Farm Dashboard",
  description: "Smart Farm on Next.js",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
