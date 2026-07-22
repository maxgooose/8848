import type { Metadata } from "next";
import "./globals.css";

const title = "8848 — Speak your way up the mountain";
const description =
  "Speak aloud on a new topic each day. An AI coach reads your voice and your thinking, and every session earns meters of altitude. At the 8,848 m summit, meet the climber whose mind is most like yours. Join the waitlist.";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  keywords: [
    "speaking coach",
    "voice coaching",
    "AI speech feedback",
    "confidence",
    "communication",
    "mind twin",
    "8848",
  ],
  openGraph: {
    title,
    description,
    type: "website",
    siteName: "8848",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
