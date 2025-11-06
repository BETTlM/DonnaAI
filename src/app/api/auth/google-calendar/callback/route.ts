// In: src/app/api/auth/google-calendar/callback/route.ts

import { google } from "googleapis";
import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * This is the callback route that Google redirects to.
 * It's responsible for exchanging the 'code' for a 'refresh_token'
 * and saving it to the user's profile.
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const searchParams = url.searchParams;

  // 1. Get the 'code' and 'state' from the URL parameters
  const code = searchParams.get("code");
  const userId = searchParams.get("state"); // This is the user's ID we passed

  if (!code || !userId) {
    // If something's wrong, redirect to the dashboard with an error
    return NextResponse.redirect(
      new URL("/dashboard?error=auth_failed", req.url)
    );
  }

  try {
    // 2. Create a new OAuth2 client
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.NEXTAUTH_URL + "/api/auth/google-calendar/callback"
    );

    // 3. Exchange the 'code' for tokens
    const { tokens } = await oauth2Client.getToken(code);
    const refresh_token = tokens.refresh_token;

    // --- THIS IS THE LOGIC FIX ---
    if (refresh_token) {
      // 4a. If we received a new refresh token, save it.
      await prisma.profile.update({
        where: { userId: userId },
        data: {
          google_refresh_token: refresh_token,
          sync_calendar: true, // Automatically enable sync
        },
      });
      console.log("SUCCESS: Saved new refresh token for user:", userId);
    } else {
      // 4b. If no new token was sent, it's fine.
      // This happens when a user re-authorizes.
      console.log("WARN: No new refresh token received for user (this is normal if already authorized):", userId);
    }
    // ----------------------------

    // 5. Redirect back to the dashboard.
    return NextResponse.redirect(
      new URL("/dashboard?success=calendar_connected", req.url)
    );

  } catch (error) {
    console.error("Error exchanging token:", error);
    return NextResponse.redirect(
      new URL("/dashboard?error=token_exchange_failed", req.url)
    );
  }
}