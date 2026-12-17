import type { Metadata } from "next";
import Link from "next/link";
import { Geist } from "next/font/google";
import { UserSwitcher } from "@/components/UserSwitcher";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Collab Docs",
  description: "A lightweight collaborative document editor.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3">
            <Link href="/" className="text-lg font-semibold tracking-tight">
              Collab Docs
            </Link>
            <UserSwitcher />
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
