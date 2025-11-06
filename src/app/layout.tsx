// In: src/app/layout.tsx

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "@/providers"; // <--- 1. Import your new component

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Bettim-SaaS", // You can change this
  description: "Your automated assistant",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {/* 2. Wrap your {children} with <Providers> */}
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}