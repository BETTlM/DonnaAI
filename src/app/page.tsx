// In: src/app/page.tsx

import { getServerSession } from "next-auth";
import { authOptions } from "./api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import LoginButton from "./LoginButton"; // Your login form
import Image from "next/image";

export default async function Home() {
  // Check if user is already logged in on the server
  const session = await getServerSession(authOptions);

  if (session) {
    // If they are, send them to the dashboard
    redirect("/dashboard");
  }

  // If not, show the homepage with the LoginButton
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex">
        <div className="fixed left-0 top-0 flex w-full justify-center border-b border-gray-300 bg-gradient-to-b from-zinc-200 pb-6 pt-8 backdrop-blur-2xl dark:border-neutral-800 dark:bg-zinc-800/30 dark:from-inherit lg:static lg:w-auto  lg:rounded-xl lg:border lg:bg-gray-200 lg:p-4 lg:dark:bg-zinc-800/30">
          
          {/* Your login form component */}
          <LoginButton />

        </div>
        <div className="fixed bottom-0 left-0 flex h-48 w-full items-end justify-center bg-gradient-to-t from-white via-white dark:from-black dark:via-black lg:static lg:size-auto lg:bg-none">
          {/* ... Vercel Logo etc ... */}
        </div>
      </div>

      {/* ... rest of the homepage template ... */}
    </main>
  );
}