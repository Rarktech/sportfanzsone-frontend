export const dynamic = "force-dynamic";
import { User } from "@/types";

type GetUser = { status: string; user: User | null };

export async function getUserFromCookie() {
  try {
    // For server-side rendering, we'll get user data from middleware
    // This will be handled by the middleware setting headers
    return null; // Will be populated by middleware
  } catch {
    return null;
  }
}
