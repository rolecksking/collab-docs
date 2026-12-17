import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import { UserSwitcher } from "@/components/UserSwitcher";
import { LogoMark } from "@/components/Logo";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Collab Docs", template: "%s · Collab Docs" },
  description: "A lightweight collaborative document editor.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-slate-100 text-slate-900">
        <header className="no-print sticky top-0 z-20 h-14 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2 rounded-md font-semibold tracking-tight focus-ring">
              <LogoMark />
              <span className="hidden sm:inline">Collab Docs</span>
            </Link>
            <UserSwitcher />
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
