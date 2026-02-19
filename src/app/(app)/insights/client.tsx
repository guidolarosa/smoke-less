"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type LogEntry = {
  date: string;
  count: number;
  enjoyedCount: number | null;
  automaticCount: number | null;
  note: string | null;
};

function generateInsights(logs: LogEntry[], baseline: number | null): string[] {
  if (logs.length === 0) return ["Start logging to see insights appear here."];
  if (logs.length < 3) return ["Keep logging — insights need at least 3 days of data."];

  const insights: string[] = [];
  const counts = logs.map((l) => l.count);
  const avg = counts.reduce((a, b) => a + b, 0) / counts.length;
  const totalEnjoyed = logs.reduce((s, l) => s + (l.enjoyedCount ?? 0), 0);
  const totalAutomatic = logs.reduce((s, l) => s + (l.automaticCount ?? 0), 0);
  const totalCigs = counts.reduce((a, b) => a + b, 0);

  if (baseline && avg < baseline) {
    const pct = Math.round(((baseline - avg) / baseline) * 100);
    insights.push(`You're averaging ${avg.toFixed(1)} cigarettes/day — ${pct}% below your baseline of ${baseline}.`);
  } else {
    insights.push(`You're averaging ${avg.toFixed(1)} cigarettes per day over the last ${logs.length} days.`);
  }

  if (totalAutomatic > 0 && totalCigs > 0) {
    const automaticPct = Math.round((totalAutomatic / totalCigs) * 100);
    if (automaticPct > 30) {
      insights.push(`${automaticPct}% of your cigarettes were automatic — smoked out of habit, not enjoyment.`);
    }
  }

  if (totalEnjoyed > 0 && totalCigs > 0) {
    const enjoyedPct = Math.round((totalEnjoyed / totalCigs) * 100);
    insights.push(`You marked ${enjoyedPct}% of cigarettes as enjoyed.`);
  }

  const recent = counts.slice(-7);
  const older = counts.slice(-14, -7);
  if (recent.length >= 5 && older.length >= 5) {
    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
    if (recentAvg < olderAvg * 0.85) {
      insights.push("Your recent week shows a noticeable reduction compared to the week before.");
    } else if (recentAvg > olderAvg * 1.15) {
      insights.push("This week was harder than the previous one. That's completely normal.");
    }
  }

  const notesWithContent = logs.filter((l) => l.note && l.note.trim().length > 0);
  if (notesWithContent.length > 0) {
    insights.push(`You've added notes on ${notesWithContent.length} day${notesWithContent.length > 1 ? "s" : ""}. Reflecting on context helps build awareness.`);
  }

  const maxDay = logs.reduce((a, b) => (b.count > a.count ? b : a), logs[0]);
  const minDay = logs.reduce((a, b) => (b.count < a.count ? b : a), logs[0]);
  const dayName = (d: string) =>
    new Date(d).toLocaleDateString("en-US", { weekday: "long" });
  if (maxDay.count !== minDay.count) {
    insights.push(`Highest: ${maxDay.count} on ${dayName(maxDay.date)}. Lowest: ${minDay.count} on ${dayName(minDay.date)}.`);
  }

  return insights;
}

export function InsightsClient({
  logs,
  baseline,
}: {
  logs: LogEntry[];
  baseline: number | null;
}) {
  const insights = generateInsights(logs, baseline);

  const counts = logs.map((l) => l.count);
  const maxCount = Math.max(...counts, 1);

  return (
    <div className="space-y-4">
      {/* 30 day chart */}
      {logs.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Daily count — last {logs.length} days
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-[2px] h-24">
              {logs.map((l, i) => (
                <div
                  key={i}
                  className="flex-1 bg-muted-foreground/20 rounded-sm transition-all hover:bg-muted-foreground/40"
                  style={{
                    height: `${Math.max(3, (l.count / maxCount) * 80)}px`,
                  }}
                  title={`${new Date(l.date).toLocaleDateString()}: ${l.count}`}
                />
              ))}
            </div>
            {baseline && baseline > 0 && (
              <div className="mt-2 relative h-px">
                <div
                  className="absolute left-0 right-0 border-t border-dashed border-muted-foreground/30"
                  style={{ bottom: `${(baseline / maxCount) * 80}px` }}
                />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Enjoyed vs Automatic breakdown */}
      {logs.some((l) => l.enjoyedCount != null || l.automaticCount != null) && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Enjoyed vs. Automatic
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(() => {
              const totalE = logs.reduce((s, l) => s + (l.enjoyedCount ?? 0), 0);
              const totalA = logs.reduce((s, l) => s + (l.automaticCount ?? 0), 0);
              const total = totalE + totalA || 1;
              return (
                <div className="space-y-3">
                  <div className="flex h-4 rounded-full overflow-hidden bg-muted">
                    <div
                      className="bg-foreground/60 transition-all"
                      style={{ width: `${(totalE / total) * 100}%` }}
                    />
                    <div
                      className="bg-muted-foreground/30 transition-all"
                      style={{ width: `${(totalA / total) * 100}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Enjoyed: {totalE}</span>
                    <span>Automatic: {totalA}</span>
                  </div>
                </div>
              );
            })()}
          </CardContent>
        </Card>
      )}

      {/* Insight cards */}
      <div className="space-y-3">
        {insights.map((text, i) => (
          <Card key={i}>
            <CardContent className="pt-5">
              <p className="text-sm leading-relaxed text-muted-foreground">{text}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
