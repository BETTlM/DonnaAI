// In: src/lib/types/next-auth.d.ts

import 'next-auth'

// This "augments" the NextAuth module
declare module 'next-auth' {
  /**
   * This is the session object that 'useSession' or 'getServerSession' will return.
   */
  interface Session {
    user: {
      id: string; // We are adding the 'id' field to the user object
    } & DefaultSession['user']; // This keeps the default fields: 'name', 'email', 'image'
  }

  /**
   * This is the user object we get from the database via the adapter.
   */
  interface User {
    id: string;
  }
}