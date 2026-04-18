import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "WeTo.ai — real-time chat",
  description:
    "WeTo.ai: real-time email-first team chat with history, filters, favorites, emojis and GIFs — built with Next.js + PartyKit.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white text-ink-900 antialiased">{children}</body>
    </html>
  );
}
