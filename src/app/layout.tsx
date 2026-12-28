import "@fontsource-variable/cairo";
import "@fontsource-variable/inter";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = { title: "WORLD QUEST — Explore. Learn. Master.", description: "A geography learning game: flags, capitals, shapes and trivia." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
