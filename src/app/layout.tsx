import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import BackendGuard from "./components/BackendGuard";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "StoryForge Simulation Engine",
  description: "Next-gen agentic narrative simulation engine",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=Bebas+Neue&family=Cinzel:wght@600;700;800;900&family=Cinzel+Decorative:wght@700;900&family=Orbitron:wght@700;900&family=Oswald:wght@600;700&family=Playfair+Display:ital,wght@0,800;0,900;1,800;1,900&family=Unbounded:wght@700;900&display=swap"
          rel="stylesheet"
        /></head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <BackendGuard>
          {children}
        </BackendGuard>
      </body>
    </html>
  );
}
