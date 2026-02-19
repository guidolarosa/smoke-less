import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/db";
import { InsightsClient } from "./client";

export default async function InsightsPage() {
  const session = await getSession();
  if (!session?.user || !("id" in session.user)) redirect("/login");
  const userId = (session.user as { id: string }).id;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { baselineCigs: true, phase: true },
  });

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  const logs = await prisma.smokingLog.findMany({
    where: { userId, date: { gte: thirtyDaysAgo } },
    orderBy: { date: "asc" },
  });

  const serialized = logs.map((l) => ({
    date: l.date.toISOString(),
    count: l.count,
    enjoyedCount: l.enjoyedCount,
    automaticCount: l.automaticCount,
    note: l.note,
  }));

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <div className="pt-2">
        <h1 className="text-xl font-semibold">Insights</h1>
        <p className="text-sm text-muted-foreground">Patterns from your last 30 days</p>
      </div>
      <InsightsClient logs={serialized} baseline={user?.baselineCigs ?? null} />
    </div>
  );
}
