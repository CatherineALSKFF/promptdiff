import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "promptdiff — Visual Diff for Prompt Engineering",
  description:
    "Compare prompt versions side by side, track iterations, and catch every change. Visual diff tool built for prompt engineering workflows.",
  keywords: [
    "prompt engineering",
    "diff tool",
    "prompt comparison",
    "text diff",
    "prompt iteration",
  ],
  openGraph: {
    title: "promptdiff",
    description: "Visual diff tool for prompt engineering",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-zinc-950 text-zinc-100 min-h-screen`}
      >
        {children}
      </body>
    </html>
  );
}
