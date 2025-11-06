// In: src/app/LoginButton.tsx
"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import { useState } from "react";

export default function LoginButton() {
  const { data: session, status } = useSession();
  const [email, setEmail] = useState(""); // State to hold the email input

  if (status === "loading") {
    return <p>Loading...</p>;
  }

  if (session) {
    // If logged in, show a simple sign out button
    return (
      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
        <p>Signed in as {session.user?.email}</p>
        <button onClick={() => signOut()}>Sign out</button>
      </div>
    );
  }

  // If NOT logged in, show the login form
  return (
    <div>
      <h3>Sign In</h3>
      {/* Email Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault(); // Prevent page reload
          // Call signIn with the 'email' provider
          signIn("email", { email: email, callbackUrl: "/dashboard" });
        }}
      >
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          required
        />
        <button type="submit">Sign in with Email</button>
      </form>

      <hr style={{ margin: "10px 0" }} />

      {/* Google Button */}
      <button onClick={() => signIn("google", { callbackUrl: "/dashboard" })}>
        Sign in with Google
      </button>
    </div>
  );
}