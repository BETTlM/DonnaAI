// In: src/app/connect-google-calendar/route.ts

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { google } from "googleapis";
import { NextResponse, NextRequest } from "next/server";
import { redirect } from "next/navigation";

// This is the scope for Google Calendar.
// It allows us to read, create, update, and delete events.
const CALENDAR_SCOPES = ["https://www.googleapis.com/auth/calendar.events"];

/**
 * This route is triggered when the user clicks "Connect Google Calendar".
 * It's responsible for generating the Google OAuth2 URL and redirecting the user.
 */
export async function GET(req: NextRequest) {
  // 1. Ensure the user is logged in.
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    // If not, redirect them to the home page.
    return redirect("/");
  }
  const userId = session.user.id;

  // 2. Create a new OAuth2 client
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    // This is the URL Google will redirect back to after the user consents
    process.env.NEXTAUTH_URL + "/api/auth/google-calendar/callback"
  );

  // 3. Generate the authorization URL
  const authorizationUrl = oauth2Client.generateAuthUrl({
    access_type: "offline", // <-- IMPORTANT: This gets us a refresh_token
    scope: CALENDAR_SCOPES,
    prompt: "consent", // <-- IMPORTANT: This forces the consent screen every time
    // We pass the user's ID in the 'state' parameter.
    // This is crucial to link the token back to the user.
    state: userId,
  });

  // 4. Redirect the user to Google's consent screen
  return NextResponse.redirect(authorizationUrl);
}