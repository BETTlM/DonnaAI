// In: src/app/dashboard/page.tsx

// This forces the page to be dynamic, fixing caching issues
export const dynamic = "force-dynamic";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import SignOutButton from "./SignOutButton";
import { revalidatePath } from "next/cache";

/**
 * This is the main, protected dashboard page.
 */
export default async function Dashboard() {
  // 1. Get the session on the server
  const session = await getServerSession(authOptions);

  // 2. If no session, redirect to the homepage to log in
  if (!session) {
    redirect("/");
  }

  // 3. Define our Server Action
  async function saveSettings(formData: FormData) {
    "use server"; // This directive enables the Server Action

    // --- THIS IS THE FIX ---
    // We add this check to satisfy TypeScript and ensure safety
    if (!session?.user?.id) {
      throw new Error("User is not authenticated.");
    }
    // -----------------------

    // Get the raw data from the form
    const phone = formData.get("phone_number") as string;
    const notionKey = formData.get("notion_key") as string;
    const notionDbId = formData.get("notion_db_id") as string;
    const syncNotion = formData.get("sync_notion") === "on";

    try {
      // Update the user's profile in the database
      await prisma.profile.update({
        // This line is now safe, as TypeScript knows session is not null
        where: { userId: session.user.id },
        data: {
          phone_number: phone,
          notion_api_key: notionKey,
          notion_database_id: notionDbId,
          sync_notion: syncNotion,
        },
      });

      // Refresh the page to show the new data
      revalidatePath("/dashboard");
    } catch (error) {
      console.error("Error saving settings:", error);
      // You could add error handling here
    }
  }

  // 4. Fetch the user's profile.
  let userProfile = await prisma.profile.findUnique({
    where: { userId: session.user.id }, // This is safe (session is checked above)
  });

  // If the user signed in but has no profile yet, create one
  if (!userProfile) {
    userProfile = await prisma.profile.create({
      data: {
        userId: session.user.id,
        email: session.user.email, // Pre-fill email from session
      },
    });
  }

  // 5. Render the page
  return (
    <div style={{ maxWidth: "800px", margin: "20px auto", padding: "20px" }}>
      <h1>Welcome, {session.user.name || session.user.email}</h1>
      <p>This is your protected dashboard. You can manage your settings here.</p>
      
      <hr style={{ margin: "20px 0" }} />

      {/* This is the main settings form. 
        It uses the 'saveSettings' Server Action.
      */}
      <form action={saveSettings}>
        <h3>Your Settings</h3>
        
        <div style={{ marginBottom: "15px" }}>
          <label htmlFor="phone">Phone Number (for reminders)</label>
          <br />
          <input
            type="text"
            id="phone"
            name="phone_number"
            defaultValue={userProfile.phone_number || ""}
            placeholder="+919876543210"
            style={{ width: "300px", padding: "8px" }}
          />
        </div>

        <h4>Notion Integration</h4>
        <div style={{ marginBottom: "15px" }}>
          <input
            type="checkbox"
            id="sync_notion"
            name="sync_notion"
            defaultChecked={userProfile.sync_notion || false}
          />
          <label htmlFor="sync_notion" style={{ marginLeft: "8px" }}>
            Enable Notion Sync
          </label>
        </div>
        <div style={{ marginBottom: "15px" }}>
          <label htmlFor="notion_key">Notion API Key</label>
          <br />
          <input
            type="password"
            id="notion_key"
            name="notion_key"
            defaultValue={userProfile.notion_api_key || ""}
            style={{ width: "100%", padding: "8px" }}
          />
        </div>
        <div style={{ marginBottom: "20px" }}>
          <label htmlFor="notion_db_id">Notion Database ID</label>
          <br />
          <input
            type="text"
            id="notion_db_id"
            name="notion_db_id"
            defaultValue={userProfile.notion_database_id || ""}
            style={{ width: "100%", padding: "8px" }}
          />
        </div>
        
        <button type="submit" style={{ padding: "10px 15px" }}>
          Save Settings
        </button>
      </form>

      <hr style={{ margin: "30px 0" }} />

      <h4>Google Calendar Integration</h4>
      {userProfile.google_refresh_token ? (
        <p style={{ color: "green" }}>✅ Google Calendar is connected.</p>
      ) : (
        <div>
          <p>Connect your Google Calendar to sync events.</p>
          <a
            href="/connect-google-calendar"
            style={{
              padding: "10px 15px",
              background: "#4285F4",
              color: "white",
              textDecoration: "none",
              borderRadius: "5px",
            }}
          >
            Connect Google Calendar
          </a>
        </div>
      )}

      <hr style={{ margin: "30px 0" }} />

      <SignOutButton />
    </div>
  );
}