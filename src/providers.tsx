// In: src/providers.tsx

"use client"; // This component must be a "use client" component

import { SessionProvider } from "next-auth/react";

// This is a simple wrapper component
// It takes 'children' (your pages) and wraps them
// with the SessionProvider from next-auth
export default function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}