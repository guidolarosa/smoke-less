import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/db";
import { PHASE_LABELS, type Phase } from "@/lib/phase";
import { DashboardClient } from "./client";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session?.user || !("id" in session.user)) redirect("/login");
  const userId = (session.user as { id: string }).id;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { onboardingDone: true, phase: true, baselineCigs: true, softCap: true, quitDate: true },
  });
  if (!user?.onboardingDone) redirect("/onboarding");

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);

  const logs = await prisma.smokingLog.findMany({
    where: { userId, date: { gte: weekAgo } },
    orderBy: { date: "asc" },
  });

  const todayLog = logs.find((l) => l.date.toDateString() === today.toDateString());
  const todayCount = todayLog?.count ?? 0;

  const dailyCounts = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    const log = logs.find((l) => l.date.toDateString() === d.toDateString());
    return {
      day: d.toLocaleDateString("en-US", { weekday: "short" }),
      count: log?.count ?? 0,
      isToday: d.toDateString() === today.toDateString(),
    };
  });

  const daysWithLogs = logs.filter((l) => l.count > 0).length;
  const totalCigs = logs.reduce((s, l) => s + l.count, 0);
  const avgPerDay = daysWithLogs > 0 ? totalCigs / daysWithLogs : 0;
  const baseline = user.baselineCigs ?? 0;
  const reduced = baseline > 0 && avgPerDay < baseline;

  let insight = "Keep logging to see patterns emerge.";
  if (daysWithLogs >= 3) {
    if (reduced) {
      const pct = Math.round(((baseline - avgPerDay) / baseline) * 100);
      insight = `You're averaging ${avgPerDay.toFixed(1)} cigarettes/day — ${pct}% below your baseline.`;
    } else {
      insight = "Your logs are building a picture of your habit. Awareness is the first step.";
    }
  }

  return (
    <div className="p-4 max-w-lg mx-auto space-y-1">
      <p className="text-xs tracking-widest uppercase text-muted-foreground pt-2">
        {PHASE_LABELS[user.phase as Phase] || user.phase}
      </p>
      <DashboardClient
        todayCount={todayCount}
        dailyCounts={dailyCounts}
        insight={insight}
        baseline={user.baselineCigs}
        softCap={user.softCap}
        phase={user.phase}
      />
    </div>
  );
}
