import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function getSession() {
  return getServerSession(authOptions);
}

export async function requireUser() {
  const session = await getSession();
  if (!session?.user || !("id" in session.user)) {
    throw new Error("Unauthorized");
  }
  return session.user as { id: string; email?: string | null; name?: string | null };
}
